import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { AiSource } from "./types";

// Public information only: no private data or credentials are read by this adapter.
// The separate Express process is local-only; hosted Groq was not authorized.
export const hostedAi = createServerFn({ method: "POST" })
  .inputValidator(z.object({ endpoint: z.enum(["/api/tanya", "/api/tanya-rag", "/api/agent"]), pertanyaan: z.string().trim().min(1).max(2000), certificateId: z.string().optional(), hashHex: z.string().optional() }))
  .handler(async ({ data }): Promise<{ jawaban: string; sumber: AiSource[]; jejak: never[] }> => {
    const { validasiInput } = await import("../../../server/validation.mjs");
    const input = validasiInput(data, data.endpoint === "/api/agent");
    const { cariCatatan, BATAS_AI } = await import("../../../server/rag.mjs");
    if (data.endpoint === "/api/tanya-rag" && cariCatatan(input.pertanyaan).length === 0) {
      return { jawaban: "Tidak ada pedoman lokal yang relevan dengan pertanyaan ini.\n\n" + BATAS_AI, sumber: [], jejak: [] };
    }
    throw new Error("Groq belum terhubung untuk versi online. Jawaban AI dan agent Devnet belum aktif.");
  });