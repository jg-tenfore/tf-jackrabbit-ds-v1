/**
 * Thumbnails for Start Here › App Flow.
 *
 * Opens each screen in the running prototype by its deep link, shoots just the
 * kiosk canvas (no demo sidebar), and writes a 600px-wide WebP to
 * public/docs/app-flow/<key>.webp. The list of shots is
 * src/stories/start-here/app-flow-shots.json, which the doc page reads too, so
 * a new screen is one line there plus a re-run here.
 *
 * Requires the prototype: `npm run dev -- -p 3000`.
 *
 *   node scripts/capture-app-flow.mjs [key ...]
 */
import { mkdir, readFile } from "node:fs/promises";
import { chromium } from "playwright";
import sharp from "sharp";

const BASE = process.env.PROTOTYPE_URL ?? "http://localhost:3000";
const OUT = "public/docs/app-flow";
const shots = JSON.parse(await readFile("src/stories/start-here/app-flow-shots.json", "utf8"));
const only = process.argv.slice(2);

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1500 } });
const failed = [];

for (const [key, { query }] of Object.entries(shots)) {
    if (only.length && !only.includes(key)) continue;
    const errors = [];
    const onError = (error) => errors.push(error.message);
    page.on("pageerror", onError);
    await page.goto(`${BASE}/?${query}`);
    // Let entrance animations and lazy images settle.
    await page.waitForTimeout(1800);
    const canvas = page.locator("[data-kiosk-canvas]").first();
    const png = await canvas.screenshot({ animations: "disabled" });
    await sharp(png).resize({ width: 600 }).webp({ quality: 82 }).toFile(`${OUT}/${key}.webp`);
    page.off("pageerror", onError);
    if (errors.length) failed.push({ key, errors });
    console.log(`${key} ✓`);
}

await browser.close();
if (failed.length) {
    console.error(JSON.stringify(failed, null, 2));
    process.exit(1);
}
