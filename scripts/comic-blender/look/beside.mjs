/**
 * The picture the owner approves a place from: today's panel on the left, the
 * new one on the right, one row for each moment, labeled in Vietnamese and in
 * the game's own fonts. The panels are those panel.spec.ts leaves.
 *
 *   node scripts/comic-blender/look/beside.mjs <panels' folder> <out.jpg> \
 *     "<title>" "<comic>-<seconds>s-<size>=<what the row shows>" ...
 *
 * PLACES=2 puts that many places side by side (a whole chapter on one sheet).
 * NOTE=<words> goes under the title: what these panels don't show yet.
 * HEADS="<left>|<right>" names the two columns in other words.
 */
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const CLIENT = resolve(import.meta.dirname, "../../../apps/client");
const THEME = "src/themes/poster/fonts";
/** Each font in both subsets Vietnamese needs. */
const HEAD = [
  `${THEME}/oswald-latin-700-normal.woff2`,
  `${THEME}/oswald-vietnamese-700-normal.woff2`,
];
const TEXT = [
  "public/assets/fonts/archivo-latin-wght-normal.woff2",
  `${THEME}/archivo-vietnamese-wght-normal.woff2`,
];
const WIDE = 860;
const PLACES = Number(process.env.PLACES ?? 1);
const NOTE = process.env.NOTE ?? "";
const HEADS =
  process.env.HEADS ?? "HIỆN TẠI TRONG GAME|BẢN MỚI (CHƯA VÀO GAME)";

const inline = (file, type) =>
  `data:${type};base64,${readFileSync(file).toString("base64")}`;

const face = (family, files, weight) =>
  files
    .map(
      (file, i) => `@font-face {
        font-family: "${family}${i}"; font-weight: ${weight};
        src: url(${inline(join(CLIENT, file), "font/woff2")});
      }`,
    )
    .join("");
const family = (name, files) => files.map((_, i) => `"${name}${i}"`).join(",");

function sheet(folder, title, rows) {
  const panel = (moment, which) =>
    `<img src="${inline(join(folder, `${moment}-${which}.png`), "image/png")}">`;
  const row = ([moment, words]) => `<section><h2>${words}</h2>
    <div>${panel(moment, "today")}${panel(moment, "new")}</div></section>`;
  const columns = HEADS.split("|").map((words) => `<p>${words}</p>`);
  const heads = `<div>${columns.join("")}</div>`;
  return `<style>
    ${face("Head", HEAD, 700)}
    ${face("Text", TEXT, "100 900")}
    body { margin: 0; padding: 24px; background: #f4ead6; color: #231a16; width: ${PLACES * (2 * WIDE + 16) + (PLACES - 1) * 48}px; }
    main { display: grid; grid-template-columns: repeat(${PLACES}, ${2 * WIDE + 16}px); gap: 0 48px; }
    h1 { font: 700 40px/1.4 ${family("Head", HEAD)}; margin: 0 0 8px; }
    h2 { font: 600 22px/1.4 ${family("Text", TEXT)}; margin: 20px 0 8px; }
    h1 + h2 { margin: 0 0 20px; max-width: ${2 * WIDE}px; }
    div { display: grid; grid-template-columns: ${WIDE}px ${WIDE}px; gap: 16px; }
    p { font: 700 28px/1.4 ${family("Head", HEAD)}; margin: 0; }
    img { width: ${WIDE}px; display: block; }
  </style><h1>${title}</h1>${NOTE && `<h2>${NOTE}</h2>`}
  <main>${heads.repeat(PLACES)}${rows.map(row).join("")}</main>`;
}

const [folder, out, title, ...rows] = process.argv.slice(2);
if (!rows.length) throw new Error("beside.mjs: no rows given");
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
const page = await browser.newPage({
  deviceScaleFactor: PLACES > 1 ? 1 : 2,
});
await page.setContent(
  sheet(
    folder,
    title,
    rows.map((r) => r.split("=")),
  ),
);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({
  path: out,
  type: "jpeg",
  quality: 88,
  fullPage: true,
});
await browser.close();
