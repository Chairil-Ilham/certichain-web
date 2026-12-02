import { describe, expect, it } from "vitest";
import { cariCatatan, susunKonteks } from "../../../server/rag.mjs";
import { validasiInput } from "../../../server/validation.mjs";
import knowledge from "../../../server/data/pengetahuan-lokal.json";
import { namaPencatat } from "../../../server/issuer.mjs";

describe("Official issuer", () => {
 it("recognizes the user-confirmed campus public wallet", () => { expect(namaPencatat("DUPoMPmu5Hbsh1RNHuc2VMV3GVCZkj8ZEZbybk5fRh4k")).toBe("Admin Akademik Universitas Nusantara"); });
 it("does not recognize another wallet", () => { expect(namaPencatat("11111111111111111111111111111111")).toBe(""); });
});

describe("Local RAG rules", () => {
 it("has precisely six pedoman IDs CC-01 through CC-06", () => { expect(knowledge.map(c => c.id)).toEqual(["CC-01", "CC-02", "CC-03", "CC-04", "CC-05", "CC-06"]); });
 it("removes common and short words", () => { expect(cariCatatan("yang dan dari ini itu apa apakah gimana bagaimana dengan untuk atau nggak tidak kalau ada adalah saya aku kamu bisa masih sertifikat akademik kampus xx")).toEqual([]); });
 it("matches the VALID and REVOKED status rule", () => { expect(cariCatatan("REVOKED dicabut")[0]?.id).toBe("CC-03"); });
 it("matches exact hash tokens regardless of case and punctuation", () => { expect(cariCatatan("HASH!!! SHA-256").some(c => c.id === "CC-02")).toBe(true); });
 it("matches prefix words with at least four letters", () => { expect(cariCatatan("pener").some(c => c.id === "CC-01")).toBe(true); expect(cariCatatan("pen")).toEqual([]); });
 it("never returns more than three positive score notes", () => { const found = cariCatatan("wallet hash status privasi kode asli", 20); expect(found).toHaveLength(3); expect(found.every(c => c.skor > 0)).toBe(true); });
 it("formats context with the real rule ID", () => { expect(susunKonteks(cariCatatan("REVOKED"))).toContain("[CC-03]"); });
 it("returns no matches for unrelated terms", () => { expect(cariCatatan("efootball sepakbola stadion")).toEqual([]); });
});
describe("Agent input safety", () => {
 it("requires a nonempty question", () => { expect(() => validasiInput({ pertanyaan: " " })).toThrow(); });
 it("accepts exactly 64 hex characters and normalizes casing", () => { expect(validasiInput({ pertanyaan: "cek", certificateId: "cert-001", hashHex: "A".repeat(64) }, true)).toEqual({ pertanyaan: "cek", certificateId: "CERT-001", hashHex: "a".repeat(64) }); });
 it.each(["a".repeat(63), "a".repeat(65), "g".repeat(64)])("rejects invalid SHA-256 %s", hash => { expect(() => validasiInput({ pertanyaan: "cek", certificateId: "CERT-001", hashHex: hash }, true)).toThrow(); });
 it("requires CERT-XXX and respects the 32-byte PDA seed limit", () => { expect(() => validasiInput({ pertanyaan: "cek", certificateId: "CERT-01" }, true)).toThrow(); expect(() => validasiInput({ pertanyaan: "cek", certificateId: "CERT-" + "1".repeat(28) }, true)).toThrow(); });
 it("requires an ID when a hash is submitted", () => { expect(() => validasiInput({ pertanyaan: "cek", hashHex: "a".repeat(64) }, true)).toThrow(); });
});
