/**
 * Asset list for Reviews › Dec 28 – Developer brief: path → [width, height, bytes].
 * Only tracked files, so work in progress never ends up in a developer's download.
 *
 *   node scripts/brief-assets.mjs
 */
import { execFileSync } from "node:child_process";
import { statSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const ROOTS = ["public/screen-assets", "public/menu-images", "public/pos-images", "public/brand"];
const OUT = "src/stories/reviews/dec-28-developer-brief/asset-manifest.json";

const files = execFileSync("git", ["ls-files", ...ROOTS], { encoding: "utf8" })
    .split("\n")
    .filter((f) => /\.(svg|png|jpe?g|webp|mp4)$/.test(f))
    // Old captures kept for comparison, not artwork.
    .filter((f) => !/reference|how-to-login\/steps\.png/.test(f));

const rows = await Promise.all(
    files.map(async (f) => {
        const { width = 0, height = 0 } = f.endsWith(".mp4") ? {} : await sharp(f).metadata();
        return [f.replace(/^public\//, ""), [width, height, statSync(f).size]];
    }),
);
writeFileSync(OUT, `${JSON.stringify(Object.fromEntries(rows), null, 0).replaceAll('],"', '],\n"')}\n`);
console.log(`${rows.length} assets`);
