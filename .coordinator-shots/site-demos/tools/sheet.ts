// Builds comparison.png: the live site and the four demos side by side, the
// first screen of each at a phone held upright (390x844), sideways (844x390)
// and a desktop (1440x900), from shots/ (tools/shoot.ts). The labels are drawn
// in the game's fonts and checked with tests/visual/font-fallback.ts before
// the picture is written. Run from the repo root:
//   npx tsx .coordinator-shots/site-demos/tools/sheet.ts
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import {
  fontFallbacks,
  describeFallback,
} from "../../../tests/visual/font-fallback.ts";

const here = path.resolve(import.meta.dirname, "..");
const ROWS = [
  [
    "current",
    "Live site today (apps/site, main)",
    "Poster yellow, hero slideshow, tabs",
  ],
  [
    "cinematic",
    "A. Cinematic",
    "Full-bleed painted battles, scrolling chapters",
  ],
  [
    "sticker",
    "B. Sticker book",
    "Die-cut fighters on cream paper, comic panels",
  ],
  ["roster", "C. Roster first", "A character select screen is the hero"],
  ["store", "D. App page", "One button, one phone, three cards"],
] as const;
const SIZES = [
  ["phone", "Phone 390×844"],
  ["landscape", "Phone sideways 844×390"],
  ["desktop", "Desktop 1440×900"],
] as const;
const img = (name: string) =>
  `data:image/png;base64,${readFileSync(path.join(here, "shots", `${name}.png`)).toString("base64")}`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400..700&display=swap">
<style>
body{margin:0;background:#0d0d0f;color:#f4ead5;font:18px/1.4 Archivo,sans-serif;padding:32px;width:max-content}
h1{font:400 44px/1.1 Anton,sans-serif;margin:0 0 4px}
.top{margin-bottom:24px;color:rgba(244,234,213,.78)}
.row{display:grid;grid-template-columns:260px auto auto auto;gap:16px;align-items:start;padding:18px 0;border-top:1px solid #2a2a30}
.row b{display:block;font:400 28px/1.1 Anton,sans-serif;color:#f4ead5;margin-bottom:6px}
.row span{color:rgba(244,234,213,.78)}
figure{margin:0}
figure img{display:block;height:300px;border:1px solid #2a2a30}
figcaption{font-size:15px;margin-top:6px;color:rgba(244,234,213,.78)}
</style></head><body>
<h1>TussleTails website: 4 design directions</h1>
<p class="top">First screen of each page, as a visitor sees it. Demos on branch claude/site-design-demos, 18 Dec 2026.</p>
${ROWS.map(
  ([id, name, idea]) =>
    `<div class="row"><div><b>${name}</b><span>${idea}</span></div>${SIZES.map(
      ([s, label]) =>
        `<figure><img src="${img(`${id}-${s}`)}" alt=""><figcaption>${label}</figcaption></figure>`,
    ).join("")}</div>`,
).join("")}
</body></html>`;

const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
const page = await browser.newPage({
  viewport: { width: 1600, height: 900 },
  deviceScaleFactor: 1,
});
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
const fallbacks = await fontFallbacks(page);
if (fallbacks.length) {
  console.error(fallbacks.map(describeFallback).join("\n"));
  process.exit(1);
}
const out = path.join(here, "comparison.png");
writeFileSync(out, await page.screenshot({ fullPage: true }));
await browser.close();
console.log(`wrote ${out} (font check: no fallback)`);
