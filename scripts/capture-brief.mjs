/**
 * Screens for Reviews › Dec 28 – Developer brief.
 *
 * Shoots every kiosk story, plus the design-system components the brief lists,
 * from a running Storybook and writes a small WebP per story to
 * public/docs/dev-brief/<story-id>.webp. A story that holds a kiosk canvas is
 * shot as just that canvas; anything else is shot as its own bounds.
 *
 * Requires Storybook: `npm run storybook`.
 *
 *   node scripts/capture-brief.mjs             every story the brief can use
 *   node scripts/capture-brief.mjs --missing   only the ones with no image yet
 *   node scripts/capture-brief.mjs <id ...>    just these
 */
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import sharp from "sharp";

const BASE = process.env.STORYBOOK_URL ?? "http://localhost:6020";
const OUT = "public/docs/dev-brief";
const PREFIXES = [
    "prototypes-kiosk-",
    "prototypes-golf-courses-",
    "explorations-check-in-upsell-",
    "design-system-components-",
    "design-system-app-chrome-",
    "reviews-dec-16-waitlist-course-options-",
    "reviews-dec-9-faster-check-in-option-a-",
];

const args = process.argv.slice(2);
const missingOnly = args.includes("--missing");
const only = args.filter((a) => !a.startsWith("--"));

const { entries } = await (await fetch(`${BASE}/index.json`)).json();
const ids = Object.values(entries)
    .filter((e) => e.type === "story" && (only.length ? only.includes(e.id) : PREFIXES.some((p) => e.id.startsWith(p))))
    .map((e) => e.id)
    .filter((id) => !missingOnly || !existsSync(`${OUT}/${id}.webp`));

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const failed = [];
const queue = [...ids];

const worker = async () => {
    const page = await browser.newPage({ viewport: { width: 900, height: 1420 } });
    for (let id = queue.shift(); id; id = queue.shift()) {
        try {
            await page.goto(`${BASE}/iframe.html?id=${id}&viewMode=story`, { waitUntil: "load" });
            await page.waitForSelector("#storybook-root > *", { timeout: 20000 });
            // Let entrance animations and lazy images settle.
            await page.waitForTimeout(1800);
            const canvas = page.locator("[data-kiosk-canvas]").first();
            const target = (await canvas.count()) ? canvas : page.locator("#storybook-root");
            const png = await target.screenshot({ animations: "disabled" });
            await sharp(png).resize({ width: 600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(`${OUT}/${id}.webp`);
        } catch (error) {
            failed.push(`${id}: ${error.message.split("\n")[0]}`);
        }
    }
    await page.close();
};

await Promise.all(Array.from({ length: 4 }, worker));
await browser.close();
console.log(`${ids.length - failed.length} of ${ids.length} captured`);
if (failed.length) {
    console.error(failed.join("\n"));
    process.exit(1);
}
