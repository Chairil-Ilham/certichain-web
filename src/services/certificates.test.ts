import { describe, expect, it } from "vitest";
import { webcrypto } from "node:crypto";
import { initialCertificates, makeCertificate, revokeCertificate, documentHash, STUDENT_NIM } from "./certificates";

function sample(index:number) { const cert=initialCertificates[index]; if(!cert) throw new Error("Missing fixture"); return cert; }

describe("Certificate simulation rules",()=>{
  it("uses CAMPUS-001 as the issuer for every dummy certificate",()=>{expect(initialCertificates.map(c=>c.issuer)).toEqual(["CAMPUS-001","CAMPUS-001","CAMPUS-001"]);});
  it("starts with at least three certificates, two valid and one revoked",()=>{expect(initialCertificates.length).toBeGreaterThanOrEqual(3);expect(initialCertificates.filter(c=>c.status==="VALID")).toHaveLength(2);expect(initialCertificates.filter(c=>c.status==="REVOKED")).toHaveLength(1);});
  it("issues CERT-004 with a SHA-256 hash and valid status",async()=>{Object.defineProperty(globalThis,"crypto",{value:webcrypto,configurable:true});const cert=await makeCertificate({name:"Bima Dummy",nim:"2021010003",program:"Informatika",degree:"Sarjana Komputer",graduationDate:"2026-11-20"},initialCertificates);expect(cert.id).toBe("CERT-004");expect(cert.status).toBe("VALID");expect(cert.issuer).toBe("CAMPUS-001");expect(cert.hash).toMatch(/^[a-f0-9]{64}$/);expect(cert.hash).toBe(await documentHash(cert));});
  it("revokes a valid certificate while retaining issuance evidence and audit timestamp",()=>{const original=sample(0);const result=revokeCertificate(original,"2026-11-20T07:00:00.000Z");expect(result.status).toBe("REVOKED");expect(result.revokedAt).toBe("2026-11-20T07:00:00.000Z");expect(result.hash).toBe(original.hash);expect(result.transaction).toBe(original.transaction);});
  it("does not replace the audit timestamp of an already revoked certificate",()=>{const result=revokeCertificate(sample(2),"2026-11-20T07:00:00.000Z");expect(result.revokedAt).toBe("2026-09-18T07:00:00.000Z");});
  it("only includes the simulated student's certificates in their portfolio",()=>{const owned=initialCertificates.filter(c=>c.nim===STUDENT_NIM);expect(owned.map(c=>c.id)).toEqual(["CERT-001","CERT-002"]);expect(owned.some(c=>c.name==="Nadia Putri")).toBe(false);});
  it("changes document hashes when personal data is modified",async()=>{Object.defineProperty(globalThis,"crypto",{value:webcrypto,configurable:true});const a=await documentHash(sample(0));const b=await documentHash({...sample(0),name:"Changed Dummy"});expect(a).not.toBe(b);});
});