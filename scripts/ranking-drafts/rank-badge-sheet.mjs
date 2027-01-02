/**
 * The PvP rank badges' sheet, drawn by the game's own component:
 * PW_CHROMIUM=<chrome> node scripts/ranking-drafts/rank-badge-sheet.mjs <out.png> <light den> <dark den>
 */
import { build } from "esbuild";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const [out, light, dark] = process.argv.slice(2);
const POSTER = "apps/client/src/themes/poster";
const bundle = await build({
  entryPoints: ["apps/client/src/art/rank-badge.ts"],
  bundle: true,
  write: false,
  format: "iife",
  globalName: "badges",
});
const font = (f) =>
  `@font-face{font-family:${f};font-weight:700;src:url(data:font/woff2;base64,${readFileSync(`${POSTER}/fonts/${f}-700-normal.woff2`).toString("base64")})}`;
const pic = (f) =>
  `data:image/webp;base64,${readFileSync(f).toString("base64")}`;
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
  viewport: { width: 1060, height: 900 },
  deviceScaleFactor: 2,
});
await page.setContent(`<html data-ui="poster"><style>${font("oswald-latin")}${font("oswald-vietnamese")}${readFileSync(`${POSTER}/rank-badge.css`, "utf8")}
body{margin:0;background:#151518;color:#f4ead5;font:700 15px/1.45 oswald-latin,oswald-vietnamese}
#sheet{width:1020px;padding:12px 20px 20px} p{margin:10px 0 4px}
.row{display:grid;grid-template-columns:repeat(7,1fr);align-items:end;justify-items:center}
.pair{display:flex;gap:12px;align-items:end}
.den{padding:13px 0;background-size:cover;background-position:50% 72%}
.cap{display:flex;align-items:center;gap:5px;line-height:1.3;text-shadow:0 0 1px #0d0d0f,1.2px 0 #0d0d0f,-1.2px 0 #0d0d0f,0 1.2px #0d0d0f,0 -1.2px #0d0d0f,1px 1px #0d0d0f,-1px -1px #0d0d0f,1px -1px #0d0d0f,-1px 1px #0d0d0f}
#zoom{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}#zoom div{height:96px;overflow:hidden}#zoom img{zoom:4;image-rendering:pixelated}
</style><div id="sheet"></div></html>`);
await page.addScriptTag({ content: bundle.outputFiles[0].text });
await page.evaluate(
  ({ NAMES, light, dark }) => {
    const sized = (svg, px) =>
      svg.replace("<svg ", `<svg style="width:${px}px;height:auto" `);
    const { rankBadge, tierBadge } = globalThis.badges;
    const row = (cell, cls = "", bg = "") =>
      `<div class="row ${cls}"${bg ? ` style="background-image:url(${bg})"` : ""}>${NAMES.map(cell).join("")}</div>`;
    const beside = (px) => (n) =>
      `<span class="cap">${sized(rankBadge(`${n} II`), px)}${n}</span>`;
    document.querySelector("#sheet").innerHTML =
      `<p>Bảy huy hiệu hạng PvP</p>${row((_, i) => sized(tierBadge(i), 120))}${row((n) => `<span>${n}</span>`)}<p>Cỡ 60 và 40 px, có nấc III, II, I</p>${row((n, i) => `<span class="pair">${sized(rankBadge(`${n} ${["III", "II", "I"][i % 3]}`, "full"), 60)}${sized(rankBadge(`${n} I`, "full"), 40)}</span>`)}<p>Cạnh tên, 18 px, phòng sáng</p>${row(beside(18), "den", light)}<p>Cạnh tên, 16 px, phòng tối</p>${row(beside(16), "den", dark)}<p>Phóng to 4 lần</p><div id="zoom"></div>`;
  },
  { NAMES, light: pic(light), dark: pic(dark) },
);
// 4x is the real pixels enlarged, never the drawing at a larger size.
const zoom = [];
for (const den of await page.locator(".den").all())
  for (const cap of await den.locator(".cap").all()) {
    const at = await cap.boundingBox();
    const shot = await page.screenshot({
      clip: { x: at.x - 4, y: at.y - 2, width: 35, height: 24 },
    });
    zoom.push(`data:image/png;base64,${shot.toString("base64")}`);
  }
await page.evaluate((zoom) => {
  document.querySelector("#zoom").innerHTML = zoom
    .map((z) => `<div><img src="${z}" width="35"></div>`)
    .join("");
}, zoom);
await page.waitForTimeout(200);
await page.locator("#sheet").screenshot({ path: out });
await browser.close();
