const SOLANA_MOCK_DELAY_MS = 1000;
const BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

/**
 * Simulasi penyimpanan bukti integritas; belum ada transaksi blockchain nyata.
 *
 * Integrasi Anchor nanti:
 * 1. Pasang `@coral-xyz/anchor` dan `@solana/web3.js` sebagai dependensi proyek.
 * 2. Simpan IDL program hasil build Anchor di `src/services/idl/certichain.json`.
 * 3. Impor IDL beserta `AnchorProvider`/`Program` di file ini, lalu ganti bagian
 *    mock di bawah dengan pemanggilan instruksi program memakai wallet pengguna.
 *    Jangan pernah meminta atau menyimpan private key, mnemonic, maupun seed phrase.
 */
export async function simpanBuktiToSolana(
  certificateId: string,
  documentHash: string,
  issuerId: string,
): Promise<string> {
  if (!certificateId.trim() || !issuerId.trim() || !/^[a-f0-9]{64}$/.test(documentHash)) {
    throw new Error("Bukti sertifikat tidak valid untuk disimpan.");
  }

  await new Promise((resolve) => setTimeout(resolve, SOLANA_MOCK_DELAY_MS));

  // Mock Transaction Signature berformat Base58, bukan signature Solana sungguhan.
  const bytes = crypto.getRandomValues(new Uint8Array(88));
  return Array.from(bytes, (byte) => BASE58_ALPHABET[byte % BASE58_ALPHABET.length]).join("");
}
