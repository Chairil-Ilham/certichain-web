import { createContext, useContext, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { useLocalDemoState } from "./local-demo";
import {
  connectPhantom,
  disconnectPhantom,
  shortAddress,
  simpanBuktiToSolana,
} from "./solanaService";

const requiredText = (label: string) =>
  z.string().trim().min(1, `${label} wajib diisi`).max(120, `${label} maksimal 120 karakter`);

export const certificateInputSchema = z.object({
  name: requiredText("Nama mahasiswa"),
  nim: requiredText("NIM"),
  program: requiredText("Program studi"),
  degree: requiredText("Nama kegiatan / gelar"),
  graduationDate: z
    .string()
    .trim()
    .min(1, "Tanggal lulus wajib diisi")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal lulus tidak valid"),
});

export type CertificateInput = z.infer<typeof certificateInputSchema>;
export type Certificate = CertificateInput & {
  id: string;
  hash: string;
  issuer: string;
  status: "VALID" | "REVOKED";
  timestamp: string;
  transaction: string;
  revokedAt?: string;
};
export const initialCertificates: Certificate[] = [
  {
    id: "CERT-001",
    name: "Aditya Pratama",
    nim: "2021010001",
    program: "Teknik Informatika",
    degree: "Sarjana Komputer",
    graduationDate: "2026-10-20",
    status: "VALID",
    hash: "a8b92c4de6f0123456789abcdef0123456789abcdef0123456789abcdef01234567",
    issuer: "CAMPUS-001",
    timestamp: "2026-10-21T08:30:00.000Z",
    transaction: "5KtP8uXc3rN7mY9dAb2Ef6Gh4Jk8Lp1Qs5Tv9Wx3Yz7Bc2De6Fg4Hj8Km1Np",
  },
  {
    id: "CERT-002",
    name: "Aditya Pratama",
    nim: "2021010001",
    program: "Teknik Informatika",
    degree: "Blockchain Development Bootcamp",
    graduationDate: "2026-11-05",
    status: "VALID",
    hash: "b3c42d5ef7a0123456789abcdef0123456789abcdef0123456789abcdef01234568",
    issuer: "CAMPUS-001",
    timestamp: "2026-11-06T03:00:00.000Z",
    transaction: "3JmR7wZv2sL6nT8cDe1Fg5Hj3Km7Np9Qr4St8Uv2Wx6Yz1Ab5Cd3Ef7Gh9Jk",
  },
  {
    id: "CERT-003",
    name: "Nadia Putri",
    nim: "2021010002",
    program: "Sistem Informasi",
    degree: "Sertifikat Asisten Laboratorium",
    graduationDate: "2026-09-15",
    status: "REVOKED",
    hash: "c4d53e6fa8b0123456789abcdef0123456789abcdef0123456789abcdef01234569",
    issuer: "CAMPUS-001",
    timestamp: "2026-09-16T05:00:00.000Z",
    transaction: "8HsN4vYu1rK5mS7bCd9Ef3Gh2Jk6Lp8Nq4Rs7Tu1Vw5Xy9Za3Bc2De6Fg8Hj",
    revokedAt: "2026-09-18T07:00:00.000Z",
  },
];

export const CERTIFICATES_KEY = "certichain_certificates";
const storedCertificateSchema = certificateInputSchema.extend({
  id: z.string().min(1), hash: z.string().min(1),
  issuer: z.string().min(1), status: z.enum(["VALID", "REVOKED"]),
  timestamp: z.string().datetime(), transaction: z.string().min(1),
  revokedAt: z.string().datetime().optional(),
}).refine(c => /^[a-f0-9]{64}$/.test(c.hash) || initialCertificates.some(seed => seed.id === c.id && seed.hash === c.hash))
  .transform(({ revokedAt, ...certificate }): Certificate => revokedAt ? { ...certificate, revokedAt } : certificate);
const storedCertificatesSchema = z.array(storedCertificateSchema)
  .refine(items => new Set(items.map(c => c.id)).size === items.length)
  .transform(items => [...items, ...initialCertificates.filter(seed => !items.some(c => c.id === seed.id))]);

export function canonicalDocument(input: CertificateInput) {
  return JSON.stringify({
    name: input.name,
    nim: input.nim,
    program: input.program,
    degree: input.degree,
    graduationDate: input.graduationDate,
  });
}

export async function documentHash(input: CertificateInput) {
  const buffer = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(canonicalDocument(input)),
  );
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function revokeCertificate(cert: Certificate, now = new Date().toISOString()): Certificate {
  return cert.status === "REVOKED" ? cert : { ...cert, status: "REVOKED", revokedAt: now };
}

export function nextCertificateId(certificates: Certificate[]): string {
  const usedIds = new Set(certificates.map((certificate) => certificate.id));
  let candidate: string;
  do {
    const randomNumber = Math.floor(100 + Math.random() * 900);
    candidate = `CERT-${randomNumber}`;
  } while (usedIds.has(candidate));
  return candidate;
}

export async function makeCertificate(
  input: CertificateInput,
  certificates: Certificate[],
): Promise<Certificate> {
  const validatedInput = certificateInputSchema.parse(input);
  const id = nextCertificateId(certificates);
  const hash = await documentHash(validatedInput);
  const issuer = "CAMPUS-001";
  const transaction = await simpanBuktiToSolana(id, hash, issuer);
  return {
    ...validatedInput,
    id,
    hash,
    issuer,
    status: "VALID",
    timestamp: new Date().toISOString(),
    transaction,
  };
}

type Store = {
  certificates: Certificate[];
  walletAddress: string | null;
  toggleWallet: () => Promise<void>;
  issue: (input: CertificateInput) => Promise<Certificate>;
  revoke: (id: string) => void;
};
const CertificateContext = createContext<Store | undefined>(undefined);

export function CertificateProvider({ children }: { children: ReactNode }) {
  const [certificates, setCertificates] = useLocalDemoState<Certificate[]>(CERTIFICATES_KEY, storedCertificatesSchema, initialCertificates);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  async function toggleWallet() {
    try {
      if (walletAddress) {
        await disconnectPhantom();
        setWalletAddress(null);
        toast.success("Phantom Wallet diputuskan");
      } else {
        const address = await connectPhantom();
        setWalletAddress(address);
        toast.success(`Phantom Wallet terhubung: ${shortAddress(address)}`, {
          description: address,
        });
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal menghubungkan Phantom Wallet");
    }
  }
  async function issue(input: CertificateInput) {
    const cert = await makeCertificate(input, certificates);
    setCertificates((previous) => [cert, ...previous]);
    return cert;
  }
  function revoke(id: string) {
    setCertificates((prev) => prev.map((c) => (c.id === id ? revokeCertificate(c) : c)));
  }
  return (
    <CertificateContext.Provider
      value={{ certificates, walletAddress, toggleWallet, issue, revoke }}
    >
      {children}
    </CertificateContext.Provider>
  );
}

export function useCertificates() {
  const store = useContext(CertificateContext);
  if (!store) throw new Error("CertificateProvider required");
  return store;
}

export function dateLabel(value: string) {
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function verificationUrl(id: string) {
  return `${window.location.origin}/verifikasi?kode=${encodeURIComponent(id)}`;
}
