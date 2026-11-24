import { Buffer } from "buffer";
import { AnchorProvider, Program, type Idl } from "@coral-xyz/anchor";
import {
  Connection,
  PublicKey,
  SystemProgram,
  clusterApiUrl,
  type Transaction,
  type VersionedTransaction,
} from "@solana/web3.js";
import idl from "@/idl/certichain.json";

if (typeof window !== "undefined") {
  const browserWindow = window as Window & { Buffer?: typeof Buffer };
  browserWindow.Buffer = browserWindow.Buffer || Buffer;
}

export const PROGRAM_ID = new PublicKey("CNbdXL4d1RLTGpLuaEYzcebuErmQ6K7hP1yAWzukcEKg");
export const DEVNET_ENDPOINT = clusterApiUrl("devnet");

export interface PhantomProvider {
  isPhantom?: boolean;
  publicKey: PublicKey | null;
  isConnected?: boolean;
  connect: (options?: { onlyIfTrusted?: boolean }) => Promise<{ publicKey: PublicKey }>;
  disconnect: () => Promise<void>;
  signTransaction: <T extends Transaction | VersionedTransaction>(transaction: T) => Promise<T>;
  signAllTransactions: <T extends Transaction | VersionedTransaction>(transactions: T[]) => Promise<T[]>;
}

type PhantomWindow = Window & {
  phantom?: { solana?: PhantomProvider };
  solana?: PhantomProvider;
};

export function getPhantomProvider(): PhantomProvider | null {
  if (typeof window === "undefined") return null;
  const w = window as PhantomWindow;
  const provider = w.phantom?.solana || w.solana;
  return provider?.isPhantom ? provider : null;
}

export function shortAddress(address: string): string {
  return address.length > 10 ? `${address.slice(0, 4)}...${address.slice(-4)}` : address;
}

export async function connectPhantom(): Promise<string> {
  const provider = getPhantomProvider();
  if (!provider) {
    throw new Error("Phantom Wallet tidak ditemukan. Pasang ekstensi Phantom terlebih dahulu.");
  }
  const response = await provider.connect();
  return response.publicKey.toBase58();
}

export async function disconnectPhantom(): Promise<void> {
  const provider = getPhantomProvider();
  if (provider) {
    await provider.disconnect();
  }
}

export async function simpanBuktiToSolana(
  certificateId: string,
  documentHash: string,
  issuerId: string,
): Promise<string> {
  if (!certificateId.trim() || !issuerId.trim() || !/^[a-f0-9]{64}$/.test(documentHash)) {
    throw new Error("Bukti sertifikat tidak valid untuk disimpan.");
  }

  const provider = getPhantomProvider();
  if (!provider) {
    throw new Error("Phantom Wallet tidak ditemukan. Hubungkan Phantom Wallet terlebih dahulu.");
  }

  if (!provider.publicKey) {
    await provider.connect();
  }

  const walletPublicKey = provider.publicKey;
  if (!walletPublicKey) {
    throw new Error("Gagal membaca alamat Phantom Wallet.");
  }

  const connection = new Connection(DEVNET_ENDPOINT, "confirmed");
  const anchorWallet = {
    publicKey: walletPublicKey,
    signTransaction: <T extends Transaction | VersionedTransaction>(tx: T) =>
      provider.signTransaction(tx),
    signAllTransactions: <T extends Transaction | VersionedTransaction>(txs: T[]) =>
      provider.signAllTransactions(txs),
  };

  const anchorProvider = new AnchorProvider(connection, anchorWallet, {
    commitment: "confirmed",
  });
  const program = new Program(idl as Idl, PROGRAM_ID, anchorProvider);

  const [sertifikatPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("sertifikat"), Buffer.from(certificateId)],
    PROGRAM_ID,
  );

  const simpanBuktiMethod = program.methods["simpanBukti"];
  if (!simpanBuktiMethod) {
    throw new Error("Instruksi simpanBukti tidak ditemukan pada IDL.");
  }

  return simpanBuktiMethod(certificateId, documentHash, issuerId)
    .accounts({
      sertifikatAccount: sertifikatPda,
      authority: walletPublicKey,
      systemProgram: SystemProgram.programId,
    })
    .rpc();
}
