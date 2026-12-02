import express from 'express';
import Groq from 'groq-sdk';
import { pathToFileURL } from 'node:url';
import { cariCatatan, susunKonteks, SYSTEM_PROMPT, BATAS_AI } from './rag.mjs';
import { validasiInput } from './validation.mjs';
import { jalankanAgent } from './agent.mjs';
export function createApp(client) {
 const app = express();
 app.disable('x-powered-by');
 app.use(express.json({ limit: '16kb' }));
 // Only the local app may invoke this loopback service; no permissive CORS.
 app.use((req, res, next) => {
  const origin = req.get('origin');
  if (origin && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return res.status(403).json({ error: 'Origin tidak diizinkan.' });
  return next();
 });
 for (const endpoint of ['/api/tanya', '/api/tanya-rag', '/api/agent']) app.post(endpoint, async (req, res) => {
  let input; try { input = validasiInput(req.body, endpoint === '/api/agent'); } catch (e) { return res.status(400).json({ error: e.message }); }
  const daftar = endpoint === '/api/tanya-rag' ? cariCatatan(input.pertanyaan) : [];
  if (endpoint === '/api/tanya-rag' && !daftar.length) return res.json({ jawaban: 'Tidak ada pedoman lokal yang relevan dengan pertanyaan ini.\n\n' + BATAS_AI, sumber: [], jejak: [] });
  if (!client && !process.env.GROQ_API_KEY) return res.status(503).json({ error: 'Groq belum terhubung. Konfigurasikan GROQ_API_KEY pada server lokal untuk mengaktifkan jawaban AI.' });
  try {
   const groq = client || new Groq({ apiKey: process.env.GROQ_API_KEY, maxRetries: 0 });
   if (endpoint === '/api/agent') return res.json(await jalankanAgent(groq, 'openai/gpt-oss-20b', input.pertanyaan, input.certificateId, input.hashHex));
   const context = endpoint === '/api/tanya-rag' ? '\nPedoman:\n' + susunKonteks(daftar) : '';
   const completion = await groq.chat.completions.create({ model: 'openai/gpt-oss-20b', messages: [{ role: 'system', content: SYSTEM_PROMPT + context }, { role: 'user', content: input.pertanyaan }], temperature: endpoint === '/api/tanya' ? 0.3 : 0.2, max_completion_tokens: 1024, reasoning_effort: 'low' });
   return res.json({ jawaban: (completion.choices[0]?.message.content || 'Tidak ada jawaban yang tersedia.') + '\n\n' + BATAS_AI, sumber: daftar, jejak: [] });
  } catch (e) {
   console.error('Groq gagal:', e.name, e.status || 'network');
   const status = e instanceof Groq.RateLimitError ? 429 : e instanceof Groq.AuthenticationError ? 500 : 502;
   return res.status(status).json({ error: status === 429 ? 'Batas penggunaan Groq tercapai. Coba lagi nanti.' : e instanceof Groq.AuthenticationError ? 'Kunci Groq tidak valid. Periksa konfigurasi server.' : e instanceof Groq.APIConnectionError ? 'Koneksi ke Groq gagal. Coba lagi nanti.' : 'Layanan Groq gagal memproses permintaan.', provider_status: e.status || null });
  }
 });
 app.use((error, req, res, next) => res.status(error.type === 'entity.too.large' ? 413 : 400).json({ error: 'Permintaan JSON tidak valid atau terlalu besar.' }));
 return app;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) createApp().listen(3001, '127.0.0.1', () => console.log('Server AI jalan di http://127.0.0.1:3001'));
