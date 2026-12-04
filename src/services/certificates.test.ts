import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { webcrypto } from "node:crypto";

const { MOCK_DEVNET_SIGNATURE } = vi.hoisted(() => ({
  MOCK_DEVNET_SIGNATURE:
    "5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d8xKp9aB2cDe3Fg4Hj5Km6Np7Qr8St9Uv1Wx2Yz3Ab4Cd",
}));

vi.mock("./solanaService", () => ({
  simpanBuktiToSolana: vi.fn().mockResolvedValue(MOCK_DEVNET_SIGNATURE),
  connectPhantom: vi.fn().mockResolvedValue("7xKp9aB2cDe3Fg4Hj5Km6Np7Qr8St9Uv1Wx2Yz3Ab4Cd"),
  disconnectPhantom: vi.fn().mockResolvedValue(undefined),
  shortAddress: (address: string) =>
    address.length > 10 ? `${address.slice(0, 4)}...${address.slice(-4)}` : address,
}));

import {
  initialCertificates,
  makeCertificate,
  revokeCertificate,
  documentHash,
  CertificateProvider,
  useCertificates,
  CERTIFICATES_KEY,
  certificateInputSchema,
  nextCertificateId,
  type CertificateInput,
} from "./certificates";
import { certificatesForStudent, initialStudents } from "./auth";

function sample(index: number) {
  const cert = initialCertificates[index];
  if (!cert) throw new Error("Missing fixture");
  return cert;
}
const validInput: CertificateInput = {
  name: "Bima Dummy",
  nim: "2021010003",
  program: "Informatika",
  degree: "Sarjana Komputer",
  graduationDate: "2026-11-20",
};

describe("Certificate simulation rules", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });
  it("uses CAMPUS-001 as the issuer for every dummy certificate", () => {
    expect(initialCertificates.map((c) => c.issuer)).toEqual([
      "CAMPUS-001",
      "CAMPUS-001",
      "CAMPUS-001",
    ]);
  });
  it("starts with at least three certificates, two valid and one revoked", () => {
    expect(initialCertificates.length).toBeGreaterThanOrEqual(3);
    expect(initialCertificates.filter((c) => c.status === "VALID")).toHaveLength(2);
    expect(initialCertificates.filter((c) => c.status === "REVOKED")).toHaveLength(1);
  });
  it.each([
    ["name", "Nama mahasiswa wajib diisi"],
    ["nim", "NIM wajib diisi"],
    ["program", "Program studi wajib diisi"],
    ["degree", "Nama kegiatan / gelar wajib diisi"],
    ["graduationDate", "Tanggal lulus wajib diisi"],
  ] as const)("rejects an empty %s field", (field, message) => {
    const result = certificateInputSchema.safeParse({ ...validInput, [field]: "   " });
    expect(result.success).toBe(false);
    if (result.success) throw new Error("Validation unexpectedly passed");
    expect(result.error.issues[0]?.message).toBe(message);
  });
  it("never chooses a certificate ID that is already present", () => {
    vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValueOnce(1.5 / 900);
    const certificates = [...initialCertificates, { ...sample(0), id: "CERT-100" }];
    expect(nextCertificateId(certificates)).toBe("CERT-101");
    expect(new Set(certificates.map((c) => c.id)).size).toBe(certificates.length);
  });
  it("issues a random unused ID with a SHA-256 hash and valid status", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    Object.defineProperty(globalThis, "crypto", { value: webcrypto, configurable: true });
    const cert = await makeCertificate(validInput, initialCertificates);
    expect(cert.id).toBe("CERT-100");
    expect(cert.status).toBe("VALID");
    expect(cert.issuer).toBe("CAMPUS-001");
    expect(cert.hash).toMatch(/^[a-f0-9]{64}$/);
    expect(cert.hash).toBe(await documentHash(cert));
    expect(cert.transaction).toBe(MOCK_DEVNET_SIGNATURE);
  });
  it("revokes a valid certificate while retaining issuance evidence and audit timestamp", () => {
    const original = sample(0);
    const result = revokeCertificate(original, "2026-11-20T07:00:00.000Z");
    expect(result.status).toBe("REVOKED");
    expect(result.revokedAt).toBe("2026-11-20T07:00:00.000Z");
    expect(result.hash).toBe(original.hash);
    expect(result.transaction).toBe(original.transaction);
  });
  it("does not replace the audit timestamp of an already revoked certificate", () => {
    const result = revokeCertificate(sample(2), "2026-11-20T07:00:00.000Z");
    expect(result.revokedAt).toBe("2026-09-18T07:00:00.000Z");
  });
  it("only includes the simulated student's certificates in their portfolio", () => {
    const student = initialStudents.find(s => s.nim === "2021010001");
    if (!student) throw new Error("Missing student");
    const owned = certificatesForStudent(initialCertificates, student);
    expect(owned.map((c) => c.id)).toEqual(["CERT-001", "CERT-002"]);
    expect(owned.some((c) => c.name === "Nadia Putri")).toBe(false);
  });
  it("changes document hashes when personal data is modified", async () => {
    Object.defineProperty(globalThis, "crypto", { value: webcrypto, configurable: true });
    const a = await documentHash(sample(0));
    const b = await documentHash({ ...sample(0), name: "Changed Dummy" });
    expect(a).not.toBe(b);
  });
  it("persists issued certificates and revocations through a provider reload", async () => {
    Object.defineProperty(globalThis, "crypto", { value: webcrypto, configurable: true });
    const first = renderHook(() => useCertificates(), { wrapper: CertificateProvider });
    let issuedId = "";
    await act(async () => { issuedId = (await first.result.current.issue(validInput)).id; });
    act(() => first.result.current.revoke(issuedId));
    await waitFor(() => expect(JSON.parse(localStorage.getItem(CERTIFICATES_KEY) ?? "[]")[0]?.status).toBe("REVOKED"));
    first.unmount();
    const second = renderHook(() => useCertificates(), { wrapper: CertificateProvider });
    await waitFor(() => expect(second.result.current.certificates.find(c => c.id === issuedId)?.status).toBe("REVOKED"));
    expect(second.result.current.certificates.find(c => c.id === issuedId)?.transaction).toBe(MOCK_DEVNET_SIGNATURE);
    expect(second.result.current.certificates).toHaveLength(4);
  });
});
