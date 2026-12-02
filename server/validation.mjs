export function validasiInput(body, agent = false) {
  if (!body || typeof body !== 'object' || typeof body.pertanyaan !== 'string' || !body.pertanyaan.trim() || body.pertanyaan.length > 2000) throw new Error('Pertanyaan wajib diisi, maksimal 2000 karakter.');
  const certificateId = typeof body.certificateId === 'string' ? body.certificateId.trim().toUpperCase() : '';
  const hashHex = typeof body.hashHex === 'string' ? body.hashHex.trim().toLowerCase() : '';
  if (agent && certificateId && !/^CERT-\d{3,27}$/.test(certificateId)) throw new Error('Certificate ID harus berformat CERT-XXX dan maksimal 32 karakter.');
  if (agent && hashHex && !/^[a-f0-9]{64}$/.test(hashHex)) throw new Error('Hash harus tepat 64 karakter hexadecimal.');
  if (agent && hashHex && !certificateId) throw new Error('Certificate ID diperlukan untuk membandingkan hash.');
  return { pertanyaan: body.pertanyaan.trim(), certificateId, hashHex };
}
