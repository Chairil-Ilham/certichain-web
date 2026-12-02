export interface Catatan { id: string; judul: string; jenis: string; kata_kunci: string[]; isi: string; sumber: string; skor: number }
export function cariCatatan(pertanyaan: string, maks?: number): Catatan[];
export function susunKonteks(daftar: Catatan[]): string;
export const BATAS_AI: string;
export const SYSTEM_PROMPT: string;
