import { BookOpen, Info } from "lucide-react";
import type { AiResult } from "@/services/ai/types";
import { plainAiText, ragPresentation } from "@/services/ai/presentation";

export function AiAnswer({ result, rag = false }: { result: AiResult; rag?: boolean }) {
  const presentation = rag ? ragPresentation(result) : { outOfScope: false, answer: plainAiText(result.jawaban) };
  return <div className="mt-6 space-y-5" aria-live="polite">
    <div className="border-l-2 border-primary pl-4"><p className="section-label mb-2">Jawaban AI</p>{presentation.outOfScope && <span className="mb-3 inline-flex items-center gap-2 rounded border border-info/20 bg-info-soft px-2 py-1 text-[11px] text-info"><Info size={13}/>Di luar pedoman kampus</span>}<p className="whitespace-pre-wrap break-words text-sm leading-7">{presentation.answer}</p></div>
    {result.sumber.length > 0 && <div className="border-t pt-4"><h4 className="mb-3 flex items-center gap-2 text-xs font-bold"><BookOpen size={15}/>Sumber pedoman dummy</h4><ul className="space-y-3">{result.sumber.map(s => <li key={s.id} className="text-xs leading-5"><span className="font-mono font-bold text-primary">[{s.id}]</span> {s.judul}<p className="text-muted-foreground">{s.sumber}</p></li>)}</ul></div>}
  </div>;
}
export function AiSafety() { return <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-muted-foreground"><Info size={14} className="mt-0.5 shrink-0"/>AI memberi indikasi, bukan vonis asli/palsu. Konfirmasi akhir oleh kampus. [CC-06]</p>; }