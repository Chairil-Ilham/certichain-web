import { createContext, useContext, useState, type ReactNode } from "react";

export type CertificateInput = { name: string; nim: string; program: string; degree: string; graduationDate: string };
export type Certificate = CertificateInput & { id: string; hash: string; issuer: string; status: "VALID" | "REVOKED"; timestamp: string; transaction: string; revokedAt?: string };
export const STUDENT_NIM = "2021010001";
export const initialCertificates: Certificate[] = [
  { id:"CERT-001", name:"Aditya Pratama", nim:STUDENT_NIM, program:"Teknik Informatika", degree:"Sarjana Komputer", graduationDate:"2026-10-20", status:"VALID", hash:"a8b92c4de6f0123456789abcdef0123456789abcdef0123456789abcdef01234567", issuer:"UNIV-NUSANTARA-001", timestamp:"2026-10-21T08:30:00.000Z", transaction:"5KtP8uXc3rN7mY9dAb2Ef6Gh4Jk8Lp1Qs5Tv9Wx3Yz7Bc2De6Fg4Hj8Km1Np" },
  { id:"CERT-002", name:"Aditya Pratama", nim:STUDENT_NIM, program:"Teknik Informatika", degree:"Blockchain Development Bootcamp", graduationDate:"2026-11-05", status:"VALID", hash:"b3c42d5ef7a0123456789abcdef0123456789abcdef0123456789abcdef01234568", issuer:"UNIV-NUSANTARA-001", timestamp:"2026-11-06T03:00:00.000Z", transaction:"3JmR7wZv2sL6nT8cDe1Fg5Hj3Km7Np9Qr4St8Uv2Wx6Yz1Ab5Cd3Ef7Gh9Jk" },
  { id:"CERT-003", name:"Nadia Putri", nim:"2021010002", program:"Sistem Informasi", degree:"Sertifikat Asisten Laboratorium", graduationDate:"2026-09-15", status:"REVOKED", hash:"c4d53e6fa8b0123456789abcdef0123456789abcdef0123456789abcdef01234569", issuer:"UNIV-NUSANTARA-001", timestamp:"2026-09-16T05:00:00.000Z", transaction:"8HsN4vYu1rK5mS7bCd9Ef3Gh2Jk6Lp8Nq4Rs7Tu1Vw5Xy9Za3Bc2De6Fg8Hj", revokedAt:"2026-09-18T07:00:00.000Z" },
];
export function canonicalDocument(input: CertificateInput) { return JSON.stringify({ name:input.name, nim:input.nim, program:input.program, degree:input.degree, graduationDate:input.graduationDate }); }
export async function documentHash(input: CertificateInput) {
  const buffer = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(canonicalDocument(input)));
  return Array.from(new Uint8Array(buffer),b => b.toString(16).padStart(2,"0")).join("");
}
export function revokeCertificate(cert: Certificate, now = new Date().toISOString()): Certificate { return cert.status === "REVOKED" ? cert : { ...cert, status:"REVOKED", revokedAt:now }; }
export async function makeCertificate(input: CertificateInput, certificates: Certificate[]): Promise<Certificate> {
  const number = Math.max(0,...certificates.map(c => Number(c.id.split("-")[1]))) + 1;
  const bytes = crypto.getRandomValues(new Uint8Array(64));
  const alphabet = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  return {...input, id:`CERT-${String(number).padStart(3,"0")}`, hash:await documentHash(input), issuer:"UNIV-NUSANTARA-001", status:"VALID", timestamp:new Date().toISOString(), transaction:Array.from(bytes,b=>alphabet[b % alphabet.length]).join("")};
}
type Store = { certificates: Certificate[]; wallet: boolean; toggleWallet: () => void; issue: (input: CertificateInput) => Promise<Certificate>; revoke: (id:string) => void };
const CertificateContext = createContext<Store | undefined>(undefined);
export function CertificateProvider({children}: {children:ReactNode}) {
  const [certificates,setCertificates] = useState(initialCertificates);
  const [wallet,setWallet] = useState(false);
  async function issue(input:CertificateInput) { const cert = await makeCertificate(input,certificates); setCertificates(prev=>[cert,...prev]); return cert; }
  function revoke(id:string) { setCertificates(prev=>prev.map(c=>c.id===id?revokeCertificate(c):c)); }
  return <CertificateContext.Provider value={{certificates,wallet,toggleWallet:()=>setWallet(v=>!v),issue,revoke}}>{children}</CertificateContext.Provider>;
}
export function useCertificates() { const store=useContext(CertificateContext); if(!store) throw new Error("CertificateProvider required"); return store; }
export function dateLabel(value:string) { return new Date(value).toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric", timeZone:"UTC"}); }
export function verificationUrl(id:string) { return `${window.location.origin}/verifikasi?kode=${encodeURIComponent(id)}`; }