import { useState, type FormEvent } from "react";
import { MessageSquareText, Send, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requestAi } from "@/services/ai/request";
import type { AiEndpoint, AiResult } from "@/services/ai/types";
import { AiAnswer, AiSafety } from "./ai-answer";

export default function TanyaAi({ endpoint = "/api/tanya-rag" }: { endpoint?: AiEndpoint }) {
  const [pertanyaan, setPertanyaan] = useState("");
  const [result, setResult] = useState<AiResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); if (busy) return;
    setBusy(true); setError(""); setResult(null);
    try { setResult(await requestAi(endpoint, { pertanyaan: pertanyaan.trim() })); }
    catch (e) { setError(e instanceof Error ? e.message : "Jawaban AI belum tersedia."); }
    finally { setBusy(false); }
  }
  return <section aria-labelledby="tanya-ai-title" className="min-w-0 border-t pt-7">
    <div className="mb-5 flex items-center gap-3"><div className="icon-tile"><MessageSquareText size={21}/></div><div><p className="section-label">Pedoman lokal · RAG</p><h3 id="tanya-ai-title" className="mt-1 text-lg font-bold">Tanya Asisten AI</h3></div></div>
    <form onSubmit={submit} className="space-y-4"><label className="field">Pertanyaan tentang sertifikat<textarea className="ai-textarea" rows={4} value={pertanyaan} onChange={e => setPertanyaan(e.target.value)} required maxLength={2000} placeholder="Apa arti status REVOKED?" disabled={busy}/></label><Button type="submit" disabled={busy || !pertanyaan.trim()}>{busy ? <LoaderCircle className="animate-spin"/> : <Send/>}{busy ? "Mencari jawaban..." : "Tanyakan"}</Button></form>
    {error && <p role="alert" className="mt-4 break-words text-xs leading-6 text-destructive">{error}</p>}
    {result && <AiAnswer result={result} rag={endpoint === "/api/tanya-rag"}/>}
    {!(endpoint === "/api/tanya-rag" && result && result.sumber.length === 0) && <AiSafety/>}
  </section>;
}