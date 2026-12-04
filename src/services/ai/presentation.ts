import type { AiResult } from "./types";

export function plainAiText(text: string): string {
  return text
    .replace(/^\s{0,3}(?:#{1,6}\s*|>\s*)+/gm, "")
    .replace(/\*\*|__|`/g, "")
    .replace(/^\s*[-*]\s+/gm, "")
    .trim();
}

export function ragPresentation(result: AiResult) {
  const outOfScope = result.sumber.length === 0;
  return {
    outOfScope,
    answer: outOfScope
      ? "Maaf, pertanyaan ini berada di luar pedoman kampus yang tersedia. Saya hanya dapat membantu pertanyaan tentang sertifikat akademik dan pedoman CertiChain. Silakan ajukan pertanyaan terkait atau hubungi kampus untuk informasi lainnya."
      : plainAiText(result.jawaban),
  };
}