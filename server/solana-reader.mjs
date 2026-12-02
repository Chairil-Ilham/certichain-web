// LOCAL NODE ONLY. Never import this module into src/ or the hosted SSR bundle.
import { readFile } from 'node:fs/promises';
import { Buffer } from 'node:buffer';
import { Connection, PublicKey } from '@solana/web3.js';
import { Program } from '@coral-xyz/anchor';
import { PENCATAT_RESMI } from './issuer.mjs';
export { PENCATAT_RESMI } from './issuer.mjs';
export const PROGRAM_ID = new PublicKey('CNbdXL4d1RLTGpLuaEYzcebuErmQ6K7hP1yAWzukcEKg');
export async function cekBuktiOnchain(certificateId, hashHex = '') {
  const id = certificateId.trim().toUpperCase();
  if (!/^CERT-\d{3,27}$/.test(id)) throw new Error('Certificate ID harus berformat CERT-XXX dan maksimal 32 karakter.');
  if (hashHex && !/^[a-fA-F0-9]{64}$/.test(hashHex)) throw new Error('Hash harus tepat 64 karakter hexadecimal.');
  const idl = JSON.parse(await readFile(new URL('../src/idl/certichain.json', import.meta.url), 'utf8'));
  const connection = new Connection(process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com', 'confirmed');
  // Read-only provider: no wallet, signatures, private key, or transactions.
  const program = new Program(idl, PROGRAM_ID, { connection });
  const [pda] = PublicKey.findProgramAddressSync([Buffer.from('sertifikat'), Buffer.from(id)], PROGRAM_ID);
  const link = `https://explorer.solana.com/address/${pda.toBase58()}?cluster=devnet`;
  const account = await program.account.buktiSertifikat.fetchNullable(pda);
  if (!account) return { tercatat: false, certificate_id: id, explorer: link, keterangan: 'Tidak ditemukan di Devnet; ini bukan vonis palsu.' };
  // Anchor checks owner and discriminator before deserializing the IDL account.
  if (account.certificateId !== id) throw new Error('Certificate ID pada akun tidak cocok dengan PDA.');
  const pencatat = account.authority.toBase58();
  const configured = process.env.OFFICIAL_ISSUER_WALLET;
  const nama = configured === pencatat ? 'Admin Akademik Universitas Nusantara' : PENCATAT_RESMI.get(pencatat);
  return { tercatat: true, certificate_id: id, issuer_id: account.issuerId, status_onchain: account.status, document_hash: account.documentHash,
    ...(hashHex ? { hash_cocok: account.documentHash.toLowerCase() === hashHex.toLowerCase() } : {}),
    pencatat, pencatat_resmi: Boolean(nama), nama_pencatat: nama || 'Belum terkonfirmasi', daftar_resmi_dikonfigurasi: Boolean(configured) || PENCATAT_RESMI.size > 0,
    waktu: new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'long', timeZone: 'Asia/Jakarta' }).format(new Date(account.timestamp.toNumber() * 1000)), explorer: link };
}
