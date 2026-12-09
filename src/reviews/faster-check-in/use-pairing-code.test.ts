import { describe, expect, it } from "vitest";
import { PAIRING_ALPHABET, groupCode, randomPairingCode } from "./use-pairing-code";

describe("randomPairingCode", () => {
    it("makes six characters from Crane's alphabet, never I or O", () => {
        for (let i = 0; i < 500; i++) {
            const code = randomPairingCode();
            expect(code).toMatch(/^[0-9A-HJ-NP-Z]{6}$/);
        }
    });

    it("does not repeat in practice", () => {
        const codes = new Set(Array.from({ length: 2000 }, () => randomPairingCode()));
        expect(codes.size).toBeGreaterThan(1990);
    });

    it("uses every character about equally (no modulo bias)", () => {
        const counts = new Map<string, number>();
        const draws = 34_000;
        const text = randomPairingCode(draws);
        for (const ch of text) counts.set(ch, (counts.get(ch) ?? 0) + 1);
        expect(counts.size).toBe(PAIRING_ALPHABET.length);
        for (const n of counts.values()) {
            expect(n).toBeGreaterThan(800);
            expect(n).toBeLessThan(1200);
        }
    });

    it("groups as two threes", () => {
        expect(groupCode("4K7Q9M")).toBe("4K7 Q9M");
    });
});
