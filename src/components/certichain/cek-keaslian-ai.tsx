import { useRef, useState, type FormEvent } from "react";
import { FileSearch, FileUp, LoaderCircle, Search, X, Activity, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { hashFile, requestAi } from "@/services/ai/request";
import type { AiResult } from "@/services/ai/types";
import { AiAnswer, AiSafety } from "./ai-answer";

export default function CekKeaslianAi() {
  const [certificateId, setCertificateId] = useState("");
  const [pertanyaan, setPertanyaan] = useState("");
  const [hashHex, setHashHex] = useState("");
  const [filename, setFilename] = useState("");
  const [hashing, setHashing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AiResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  async function chooseFile(file?: File) {
    setHashHex(""); setFilename(""); setError(""); setResult(null);
    if (!file) return;
    setHashing(true);
    try { const hash = await hashFile(file); setHashHex(hash); setFilename(file.name); }
    catch { setError("Hash file gagal dihitung. Pilih ulang dokumen dummy."); }
    finally { setHashing(false); }
  }
  async function submit(event: FormEvent) {
    event.preventDefault(); if (busy || hashing) return;
    const id = certificateId.trim().toUpperCase();
    if (!/^CERT-\d{3,27}$/.test(id)) { setError("Certificate ID harus berformat CERT-XXX dan maksimal 32 karakter."); return; }
    setBusy(true); setError(""); setResult(null);
    try { setResult(await requestAi("/api/agent", { pertanyaan: pertanyaan.trim(), certificateId: id, hashHex })); }
    catch (e) { setError(e instanceof Error ? e.message : "Analisis AI belum tersedia."); }
    finally { setBusy(false); }
  }
  return <section aria-labelledby="agent-ai-title" className="min-w-0 border-t pt-7">
    <div className="mb-5 flex items-center gap-3"><div className="icon-tile blue"><FileSearch size={21}/></div><div><p className="section-label">Solana Devnet · Read-only</p><h3 id="agent-ai-title" className="mt-1 text-lg font-bold">Analisis Bukti AI</h3></div></div>
    <form onSubmit={submit} className="space-y-4"><label className="field">Certificate ID<input value={certificateId} onChange={e => setCertificateId(e.target.value)} className="font-mono" placeholder="CERT-001" required maxLength={32} disabled={busy}/></label>
      <div><p className="mb-2 text-xs font-semibold">Dokumen dummy <span className="font-normal text-muted-foreground">(opsional)</span></p><input ref={fileRef} type="file" className="sr-only" aria-label="Dokumen dummy untuk hash" onChange={e => void chooseFile(e.target.files?.[0])} disabled={busy || hashing}/><div className="flex min-w-0 items-center gap-2"><Button type="button" variant="outline" disabled={busy || hashing} onClick={() => fileRef.current?.click()}>{hashing ? <LoaderCircle className="animate-spin"/> : <FileUp/>}{hashing ? "Menghitung hash..." : "Pilih dokumen"}</Button>{filename && <><span className="min-w-0 flex-1 truncate text-xs" title={filename}>{filename}</span><Button type="button" variant="ghost" size="icon" aria-label="Hapus dokumen" disabled={busy} onClick={() => { setHashHex(""); setFilename(""); setResult(null); if (fileRef.current) fileRef.current.value = ""; }}><X/></Button></>}</div>
      {hashHex && <p className="mt-3 break-all rounded-md border bg-muted p-3 font-mono text-[10px] leading-5" aria-label="SHA-256 file">{hashHex}</p>}
      <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-5 text-muted-foreground"><LockKeyhole size={12} className="mt-1 shrink-0"/>File tetap di browser; hanya hash dikirim. Hash file berbeda dari hash data JSON penerbitan. [CC-02, CC-04]</p></div>
      <label className="field">Pertanyaan untuk analisis<textarea className="ai-textarea" rows={3} value={pertanyaan} onChange={e => setPertanyaan(e.target.value)} required maxLength={2000} placeholder="Apa indikasi dari bukti dan status sertifikat ini?" disabled={busy}/></label>
      <Button type="submit" disabled={busy || hashing || !certificateId.trim() || !pertanyaan.trim()}>{busy ? <LoaderCircle className="animate-spin"/> : <Search/>}{busy ? "Memeriksa bukti..." : "Analisis bukti"}</Button></form>
    {error && <p role="alert" className="mt-4 break-words text-xs leading-6 text-destructive">{error}</p>}
    {result && <>{result.jejak.length > 0 && <div className="mt-6 border-t pt-4"><h4 className="mb-3 flex items-center gap-2 text-xs font-bold"><Activity size={15}/>Jejak pemeriksaan</h4><ol className="space-y-2">{result.jejak.map((t, i) => <li key={i}><details className="border-l-2 border-info pl-3"><summary className="cursor-pointer break-all py-2 font-mono text-[11px]">{i + 1}. {t.tool}</summary><pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words bg-muted p-3 text-[10px] leading-5">{JSON.stringify({ parameter: t.parameter, hasil: t.hasil }, null, 2)}</pre></details></li>)}</ol></div>}<AiAnswer result={result}/></>}
    <AiSafety/>
  </section>;
}