import { createClientOnlyFn } from "@tanstack/react-start";
import type { Idl } from "@coral-xyz/anchor";
import type { PublicKey, Transaction, VersionedTransaction } from "@solana/web3.js";
import idl from "@/idl/certichain.json";

export const PROGRAM_ID_STRING = "CNbdXL4d1RLTGpLuaEYzcebuErmQ6K7hP1yAWzukcEKg";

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

export const connectPhantom = createClientOnlyFn(async (): Promise<string> => {
  const provider = getPhantomProvider();
  if (!provider) {
    throw new Error("Phantom Wallet tidak ditemukan. Pasang ekstensi Phantom terlebih dahulu.");
  }
  const response = await provider.connect();
  return response.publicKey.toBase58();
});

export const disconnectPhantom = createClientOnlyFn(async (): Promise<void> => {
  const provider = getPhantomProvider();
  if (provider) {
    await provider.disconnect();
  }
});

export const simpanBuktiToSolana = createClientOnlyFn(
  async (certificateId: string, documentHash: string, issuerId: string): Promise<string> => {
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

    const [{ Buffer }, { AnchorProvider, Program }, { Connection, PublicKey, SystemProgram, clusterApiUrl }] =
      await Promise.all([
        import("buffer"),
        import("@coral-xyz/anchor"),
        import("@solana/web3.js"),
      ]);

    if (typeof window !== "undefined") {
      const browserWindow = window as Window & { Buffer?: typeof Buffer };
      browserWindow.Buffer = browserWindow.Buffer || Buffer;
    }

    const programId = new PublicKey(PROGRAM_ID_STRING);
    const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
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
    const program = new Program(idl as Idl, programId, anchorProvider);

    const [sertifikatPda] = PublicKey.findProgramAddressSync(
      [Buffer.from("sertifikat"), Buffer.from(certificateId)],
      programId,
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
  },
);
