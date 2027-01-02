/** Draws the rank badges' sheet: node scripts/ranking-drafts/rank-badge-sheet.mjs <out.png> */
import { build } from "esbuild";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const out = process.argv[2];
const js = (
  await build({
    entryPoints: ["scripts/ranking-drafts/rank-badges.ts"],
    bundle: true,
    write: false,
    format: "iife",
    globalName: "draft",
  })
).outputFiles[0].text;
const pic = (f) =>
  `data:image/webp;base64,${readFileSync(f).toString("base64")}`;
const [light, dark] = process.argv.slice(3);
const NAMES = [
  "Sprout",
  "Spark",
  "Flare",
  "Tempest",
  "Prism",
  "Nova",
  "Legend",
];
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
const page = await browser.newPage({
  viewport: { width: 1180, height: 1500 },
  deviceScaleFactor: 2,
});
await page.setContent(`<style>
body{margin:0;background:#151518;color:#f4ead5;font:600 14px/1.3 sans-serif}
h2{margin:0;padding:12px 20px 4px;font-size:18px} section{padding:6px 20px}
.big{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;gap:6px}
.big div{display:grid;justify-items:center;align-items:end;gap:4px}
.den{display:grid;grid-template-columns:repeat(7,1fr);padding:14px 8px;background-size:cover;background-position:50% 72%;margin:6px 0}
.cap{display:flex;align-items:center;justify-content:center;gap:5px;font:700 15px/1 sans-serif;color:#f4ead5;text-shadow:0 0 2px #0d0d0f,1px 1px 0 #0d0d0f,-1px -1px 0 #0d0d0f,1px -1px 0 #0d0d0f,-1px 1px 0 #0d0d0f}
.cap svg{flex:none}</style>`);
await page.addScriptTag({ content: js });
await page.evaluate(
  ({ NAMES, light, dark }) => {
    const b = globalThis.draft.rankBadgeDraft;
    const TITLE = {
      A: "A: the thing itself",
      B: "B: the same sign on a crest",
    };
    document.body.insertAdjacentHTML(
      "beforeend",
      ["A", "B"]
        .map(
          (w) =>
            `<h2>${TITLE[w]}</h2><section><div class="big">${NAMES.map((n, i) => `<div>${b(w, i, 88)}<span>${n}</span></div>`).join("")}</div><div class="big" style="margin:8px 0">${NAMES.map((_, i) => `<div style="grid-auto-flow:column;justify-content:center;gap:10px">${b(w, i, 60, i % 3)}${b(w, i, 40, 2)}</div>`).join("")}</div>${[
              light,
              dark,
            ]
              .map(
                (d, k) =>
                  `<div class="den" id="${w}${k}" style="background-image:url(${d})">${NAMES.map((n, i) => `<span class="cap">${b(w, i, k ? 16 : 18)}${n}</span>`).join("")}</div>`,
              )
              .join("")}</section>`,
        )
        .join(""),
    );
  },
  { NAMES, light: pic(light), dark: pic(dark) },
);
await page.waitForTimeout(300);
await page.screenshot({ path: out, fullPage: true });
for (const id of ["A0", "A1", "B0", "B1"])
  await page
    .locator(`#${id}`)
    .screenshot({ path: out.replace(".png", `-${id}.png`) });
await browser.close();
