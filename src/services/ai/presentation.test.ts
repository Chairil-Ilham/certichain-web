import { describe, expect, it } from "vitest";
import { plainAiText, ragPresentation } from "./presentation";

describe("RAG scope presentation", () => {
  it("marks empty-source results as out of scope rather than displaying unsupported advice", () => {
    const result = ragPresentation({ jawaban: "Unsupported advice [CC-06]", sumber: [], jejak: [] });
    expect(result.outOfScope).toBe(true);
    expect(result.answer).not.toContain("Unsupported advice");
    expect(result.answer).not.toContain("[CC-06]");
  });
  it("keeps supported answers in scope", () => {
    expect(ragPresentation({ jawaban: "Sertifikat dicabut.", sumber: [{ id: "CC-01", judul: "Status", isi: "", sumber: "Kampus" }], jejak: [] }).outOfScope).toBe(false);
  });
});