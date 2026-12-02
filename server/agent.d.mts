export const tools: unknown[];
export function jalankanAgent(groq: { chat: { completions: { create: (payload: unknown) => Promise<unknown> } } }, model: string, pertanyaan: string, certificateId?: string, hashHex?: string, reader?: (id: string, hash: string) => Promise<unknown>): Promise<{ jawaban: string; jejak: unknown[]; sumber: unknown[] }>;
