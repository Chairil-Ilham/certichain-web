export type AiEndpoint = "/api/tanya" | "/api/tanya-rag" | "/api/agent";
export interface AiSource { id: string; judul: string; isi: string; sumber: string }
export interface AiTrace { tool: string; parameter: Record<string, unknown>; hasil: unknown }
export interface AiResult { jawaban: string; sumber: AiSource[]; jejak: AiTrace[] }
export interface AiInput { pertanyaan: string; certificateId?: string; hashHex?: string }