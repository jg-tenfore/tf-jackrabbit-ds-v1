import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { assetsIn, featureAssets, featureMarkdown, requestsCsv, zip } from "./export";
import { FEATURES, REQUESTS, shotIds } from "./features";

describe("Dec 28 developer brief", () => {
    const ids = REQUESTS.map((r) => r.id);

    it("gives every request its own id", () => {
        expect(new Set(ids).size).toBe(ids.length);
    });

    it("only depends on requests that exist, and never in a circle", () => {
        const after = new Map(REQUESTS.map((r) => [r.id, r.after ?? []]));
        const visit = (id: string, path: string[]): void => {
            expect(path, `${[...path, id].join(" → ")}`).not.toContain(id);
            expect(ids, `${path.at(-1)} depends on ${id}`).toContain(id);
            after.get(id)!.forEach((next) => visit(next, [...path, id]));
        };
        ids.forEach((id) => visit(id, []));
    });

    it("never schedules a first-release request behind a later one", () => {
        const release = new Map(REQUESTS.map((r) => [r.id, r.release]));
        const wrong = REQUESTS.filter((r) => r.release !== "later").flatMap((r) =>
            (r.after ?? []).filter((a) => release.get(a) === "later").map((a) => `${r.id} after ${a}`),
        );
        expect(wrong).toEqual([]);
    });

    it("has a picture for every screen it names", () => {
        const missing = FEATURES.flatMap(shotIds).filter((id) => !existsSync(`public/docs/dev-brief/${id}.webp`));
        expect(missing).toEqual([]);
    });

    it("points at real component files and real assets", () => {
        const files = FEATURES.flatMap((f) => f.elements.map((e) => `src/components/kiosk/${e.file}`));
        expect(files.filter((f) => !existsSync(f))).toEqual([]);
        expect(FEATURES.flatMap((f) => f.assets.filter((g) => assetsIn(g).length === 0).map((g) => `${f.title}: ${g.title}`))).toEqual([]);
        expect(FEATURES.flatMap(featureAssets).filter((a) => !existsSync(`public/${a.path}`))).toEqual([]);
    });

    it("exports the PRD, the request list and a valid zip", async () => {
        FEATURES.forEach((f) => f.requests.forEach((r) => expect(featureMarkdown(f)).toContain(`${r.id}: ${r.title}`)));
        expect(requestsCsv().startsWith('"ID","Feature"')).toBe(true);
        const bytes = new Uint8Array(await zip([{ name: "a/b.txt", data: new TextEncoder().encode("hello") }]).arrayBuffer());
        // "hello" has a well-known CRC-32 of 0x3610a686.
        expect(new DataView(bytes.buffer).getUint32(14, true)).toBe(0x3610a686);
    });
});
