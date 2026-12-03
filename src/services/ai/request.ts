import { hostedAi } from "./ai.functions";
import type { AiEndpoint, AiInput, AiResult } from "./types";

export async function requestAi(endpoint: AiEndpoint, input: AiInput): Promise<AiResult> {
  if (!import.meta.env.DEV) return hostedAi({ data: { endpoint, ...input } });
  let response: Response;
  try {
    response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
  } catch { throw new Error("Server AI lokal tidak tersedia. Jalankan server lokal terlebih dahulu."); }
  // The managed preview strips Vite proxies; use the hosted adapter on its 404.
  // A local checkout with a working proxy continues to use the Express server.
  if (response.status === 404) return hostedAi({ data: { endpoint, ...input } });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = body && typeof body === "object" && "error" in body && typeof body.error === "string" ? body.error : "Server AI lokal tidak tersedia atau gagal memproses permintaan.";
    throw new Error(message);
  }
  if (!body || typeof body !== "object" || !("jawaban" in body) || typeof body.jawaban !== "string" || !("sumber" in body) || !Array.isArray(body.sumber) || !("jejak" in body) || !Array.isArray(body.jejak)) throw new Error("Jawaban server AI tidak valid.");
  return body as AiResult;
}

export async function hashFile(file: File): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}