import { test } from 'node:test';
import assert from 'node:assert/strict';
import Groq from 'groq-sdk';
import { createApp } from './index.mjs';
import { jalankanAgent } from './agent.mjs';

async function withApp(client, fn) {
 const server = createApp(client).listen(0, '127.0.0.1');
 await new Promise(resolve => server.once('listening', resolve));
 try { await fn(`http://127.0.0.1:${server.address().port}`); } finally { await new Promise(resolve => server.close(resolve)); }
}
const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
test('RAG with no matches does not call Groq', async () => {
 let calls = 0;
 await withApp({ chat: { completions: { create: () => { calls++; throw new Error('must not run'); } } } }, async url => {
  const response = await post(url + '/api/tanya-rag', { pertanyaan: 'efootball stadion' });
  assert.equal(response.status, 200); assert.deepEqual((await response.json()).sumber, []); assert.equal(calls, 0);
 });
});
test('LLM endpoints preserve model, temperatures and token limit', async () => {
 const payloads = [];
 await withApp({ chat: { completions: { create: async payload => { payloads.push(payload); return { choices: [{ message: { content: 'Indikasi status [CC-03]' } }] }; } } } }, async url => {
  for (const endpoint of ['/api/tanya', '/api/tanya-rag']) { const response = await post(url + endpoint, { pertanyaan: 'REVOKED dicabut' }); assert.equal(response.status, 200); }
 });
 assert.deepEqual(payloads.map(p => p.temperature), [0.3, 0.2]);
 for (const p of payloads) { assert.equal(p.model, 'openai/gpt-oss-20b'); assert.equal(p.max_completion_tokens, 1024); assert.equal(p.reasoning_effort, 'low'); }
});
test('invalid hash is rejected before Groq', async () => {
 await withApp({ chat: { completions: { create: () => { throw new Error('must not run'); } } } }, async url => {
  const response = await post(url + '/api/agent', { pertanyaan: 'cek', certificateId: 'CERT-001', hashHex: 'a'.repeat(63) }); assert.equal(response.status, 400);
 });
});
test('provider rate, auth and connection errors map to 429, 500, 502', async () => {
 for (const [error, status] of [[new Groq.RateLimitError(429, {}, 'rate', new Headers()), 429], [new Groq.AuthenticationError(401, {}, 'auth', new Headers()), 500], [new Groq.APIConnectionError({ message: 'offline' }), 502], [new Groq.APIError(500, {}, 'provider', new Headers()), 502]]) {
  await withApp({ chat: { completions: { create: async () => { throw error; } } } }, async url => { assert.equal((await post(url + '/api/tanya', { pertanyaan: 'hash' })).status, status); });
 }
});
test('agent reads requested ID and hash before conclusion and exposes traces', async () => {
 const reads = [];
 const client = { chat: { completions: { create: async () => ({ choices: [{ message: { role: 'assistant', content: 'Indikasi terbatas [CC-02] [CC-06]' } }] }) } } };
 const result = await jalankanAgent(client, 'openai/gpt-oss-20b', 'cek hash', 'CERT-001', 'a'.repeat(64), async (id, hash) => { reads.push({ id, hash }); return { tercatat: false }; });
 assert.deepEqual(reads, [{ id: 'CERT-001', hash: 'a'.repeat(64) }]); assert.equal(result.jejak[1].tool, 'cek_bukti_onchain');
 assert.ok(result.sumber.some(s => s.id === 'CC-02'));
});
test('agent stops after five model rounds and blocks unknown tool execution', async () => {
 let calls = 0;
 const client = { chat: { completions: { create: async () => { calls++; return { choices: [{ message: { role: 'assistant', tool_calls: [{ id: String(calls), type: 'function', function: { name: 'send_transaction', arguments: '{}' } }] } }] }; } } } };
 const result = await jalankanAgent(client, 'openai/gpt-oss-20b', 'cek', '', '', async () => { throw new Error('must not execute'); });
 assert.equal(calls, 5); assert.ok(result.jejak.filter(t => t.tool === 'send_transaction').every(t => t.hasil.error));
});
