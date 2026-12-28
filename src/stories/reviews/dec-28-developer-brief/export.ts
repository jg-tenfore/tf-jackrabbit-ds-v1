/**
 * What a developer can take away: one feature as a folder (prd.md, screens,
 * assets), one request as Markdown for a ticket, every request as a CSV.
 * All of it is built in the browser from the same data as the pages, so a
 * download can't fall behind them.
 */
import MANIFEST from "./asset-manifest.json";
import { REQUESTS, shotIds } from "./features";
import type { AssetGroup, Feature, FeatureRequest, Kind, Release } from "./types";

export const KIND: Record<Kind, string> = {
    restyle: "Restyle",
    change: "Change",
    app: "New in the app",
    backend: "Needs back end",
    design: "Needs design",
};

export const RELEASE: Record<Release, string> = { first: "First release", range: "Range launch", later: "Later" };

export interface Asset {
    path: string;
    name: string;
    width: number;
    height: number;
    bytes: number;
}

const ASSETS: Asset[] = Object.entries(MANIFEST as unknown as Record<string, [number, number, number]>).map(([path, [width, height, bytes]]) => ({
    path,
    name: path.split("/").pop() ?? path,
    width,
    height,
    bytes,
}));

export const assetsIn = (group: AssetGroup) => ASSETS.filter((a) => group.match.some((m) => a.path.startsWith(m)));

/** Every asset a feature uses, once each. */
export const featureAssets = (f: Feature) => [...new Map(f.assets.flatMap(assetsIn).map((a) => [a.path, a])).values()];

export const shotSrc = (id: string) => `docs/dev-brief/${id}.webp`;

export const kb = (bytes: number) => (bytes > 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`);

/* ---------------------------------------------------------------- markdown */

const list = (items: string[], mark = "-") => items.map((i) => `${mark} ${i}`).join("\n");
const cell = (s: string) => s.replaceAll("|", "\\|");
const table = (head: string[], rows: string[][]) => [head, head.map(() => "---"), ...rows].map((r) => `| ${r.map(cell).join(" | ")} |`).join("\n");

export const requestMarkdown = (r: FeatureRequest, level = "##") =>
    [
        `${level} ${r.id}: ${r.title}`,
        `**${KIND[r.kind]}** · Size ${r.size} (design estimate) · ${RELEASE[r.release]}`,
        r.why,
        `**Build**\n\n${list(r.build)}`,
        `**Done when**\n\n${list(r.accept, "- [ ]")}`,
        r.needs && `**Needs:** ${r.needs}`,
        r.after?.length && `**After:** ${r.after.join(", ")}`,
        r.screens?.length && `**Screens:** ${r.screens.map((s) => `${s}.webp`).join(", ")}`,
        r.linear?.length && `**Related:** ${r.linear.join(", ")}`,
    ]
        .filter(Boolean)
        .join("\n\n");

export const featureMarkdown = (f: Feature) =>
    [
        `# ${f.n}. ${f.title}`,
        "JackRabbit kiosk · Developer brief · Dec 28, 2026",
        f.brief,
        `## The problem\n\n${f.problem}`,
        `**Who it's for:** ${f.who}`,
        `## How we'll know it worked\n\n${list(f.success)}`,
        `## In\n\n${list(f.inScope)}`,
        `## Out\n\n${list(f.outScope)}`,
        `## Flow\n\n${f.flow.map((s, i) => `${i + 1}. **${s.title}.** ${s.text} (${s.screen}.webp)`).join("\n")}`,
        `## The app today, and what changes\n\n${table(
            ["Part", "Today", "Change"],
            f.today.map((t) => [t.part, t.today, t.change]),
        )}`,
        `## Feature requests\n\n${f.requests.map((r) => requestMarkdown(r, "###")).join("\n\n")}`,
        `## Edge cases\n\n${table(
            ["When", "Then", "Drawn"],
            f.edges.map((e) => [e.when, e.then, e.screen ? `${e.screen}.webp` : "No"]),
        )}`,
        `## Data\n\n${table(
            ["What", "Used for", "Status"],
            f.data.map((d) => [d.what, d.used, d.status]),
        )}`,
        `## Open questions\n\n${table(
            ["Question", "Recommended", "Who decides"],
            f.open.map((o) => [o.q, o.recommend, o.who]),
        )}`,
        `## Elements\n\n${table(
            ["Element", "Does", "States", "Prototype source"],
            f.elements.map((e) => [e.name, e.does, e.states, `src/components/kiosk/${e.file}`]),
        )}`,
    ].join("\n\n") + "\n";

export const requestsCsv = () => {
    const q = (s: string) => `"${s.replaceAll('"', '""')}"`;
    const head = ["ID", "Feature", "Title", "Type", "Size", "Release", "After", "Needs", "Description"];
    const rows = REQUESTS.map((r) => [
        r.id,
        r.feature.title,
        r.title,
        KIND[r.kind],
        r.size,
        RELEASE[r.release],
        (r.after ?? []).join(" "),
        r.needs ?? "",
        requestMarkdown(r),
    ]);
    return [head, ...rows].map((r) => r.map(q).join(",")).join("\r\n");
};

/* --------------------------------------------------------------------- zip */

const CRC = Uint32Array.from({ length: 256 }, (_, n) => {
    let v = n;
    for (let i = 0; i < 8; i++) v = v & 1 ? 0xedb88320 ^ (v >>> 1) : v >>> 1;
    return v;
});

const crc32 = (data: Uint8Array) => {
    let v = 0xffffffff;
    for (const byte of data) v = CRC[(v ^ byte) & 0xff] ^ (v >>> 8);
    return (v ^ 0xffffffff) >>> 0;
};

export interface ZipEntry {
    name: string;
    data: Uint8Array<ArrayBuffer>;
}

/** A plain, uncompressed zip. Images and video don't shrink, so there's nothing to gain from a library. */
export const zip = (entries: ZipEntry[]): Blob => {
    const parts: Uint8Array<ArrayBuffer>[] = [];
    const directory: Uint8Array<ArrayBuffer>[] = [];
    let offset = 0;

    for (const { name, data } of entries) {
        const path = new TextEncoder().encode(name);
        const crc = crc32(data);
        // Shared by the local header and the directory: version, UTF-8 names, stored, a fixed date (2026-12-28), sizes.
        const common = new DataView(new ArrayBuffer(26));
        common.setUint16(0, 20, true);
        common.setUint16(2, 0x0800, true);
        common.setUint16(8, ((2026 - 1980) << 9) | (12 << 5) | 28, true);
        common.setUint32(10, crc, true);
        common.setUint32(14, data.length, true);
        common.setUint32(18, data.length, true);
        common.setUint16(22, path.length, true);

        const local = new Uint8Array(30 + path.length);
        new DataView(local.buffer).setUint32(0, 0x04034b50, true);
        local.set(new Uint8Array(common.buffer), 4);
        local.set(path, 30);

        const central = new Uint8Array(46 + path.length);
        const view = new DataView(central.buffer);
        view.setUint32(0, 0x02014b50, true);
        view.setUint16(4, 20, true);
        central.set(new Uint8Array(common.buffer), 6);
        view.setUint32(42, offset, true);
        central.set(path, 46);

        parts.push(local, data);
        directory.push(central);
        offset += local.length + data.length;
    }

    const end = new Uint8Array(22);
    const view = new DataView(end.buffer);
    view.setUint32(0, 0x06054b50, true);
    view.setUint16(8, entries.length, true);
    view.setUint16(10, entries.length, true);
    view.setUint32(
        12,
        directory.reduce((n, d) => n + d.length, 0),
        true,
    );
    view.setUint32(16, offset, true);
    return new Blob([...parts, ...directory, end], { type: "application/zip" });
};

export const save = (blob: Blob, name: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
};

const get = async (path: string) => {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`${path}: ${res.status}`);
    return new Uint8Array(await res.arrayBuffer());
};

export const folderName = (f: Feature) => `${String(f.n).padStart(2, "0")}-${f.key}`;

/** prd.md, screens/ and assets/ for one feature. */
export const featureFolder = async (f: Feature): Promise<Blob> => {
    const root = folderName(f);
    const files = [
        ...shotIds(f).map((id) => ({ name: `${root}/screens/${id}.webp`, path: shotSrc(id) })),
        ...featureAssets(f).map((a) => ({ name: `${root}/assets/${a.path}`, path: a.path })),
    ];
    const fetched = await Promise.all(files.map(async ({ name, path }) => ({ name, data: await get(path) })));
    return zip([{ name: `${root}/prd.md`, data: new TextEncoder().encode(featureMarkdown(f)) }, ...fetched]);
};
