/**
 * A cover as a page, in the game's Poster look (docs/ui-themes.md), in
 * three layers:
 *
 * 1. the backdrop, full bleed from under the words to the bottom edge: a
 *    real battle behind Poster's slanted ink edge, or a spotlight; it runs
 *    under TikTok's buttons, where only words must not go;
 * 2. the champions, big cut-outs drawn by the game (figures.ts);
 * 3. the words, a column at the top of the safe zone (safe-zone.ts), on the
 *    colour of what the cover shows under the Lobby's halftone: ink words
 *    with no box behind them, the punchline on Poster's skewed ink plate.
 *
 * Each word block carries `data-keep`, so make-covers.ts can check it stays
 * in the safe zone.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { POSTER_FONTS } from "../shared/poster-fonts.mjs";
import type { Backdrop, Cover, Figure, Tag } from "./covers";
import { COVER, KEEP } from "./safe-zone";
import { token } from "./tokens";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const url = (p: string) => "file://" + path.resolve(ROOT, p);
const esc = (s: string) =>
  s.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!,
  );

/** The game's wordmark (docs/wordmark.md): with the ribbon for light grounds. */
const WORDMARK = {
  ribbon: "apps/site/img/wordmark-ribbon.svg",
  plain: "apps/client/public/assets/wordmark.svg",
};

/** The slant of the backdrop's top edge, px over the cover's width. */
const SLANT = 90;

/** A PNG's size, from its header. */
export function pngSize(file: string) {
  const b = readFileSync(path.join(ROOT, file));
  if (b.toString("latin1", 1, 4) !== "PNG")
    throw new Error(`tiktok covers: ${file} is not a PNG`);
  return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
}

/** The backdrop layer. A battle frame is scaled so its crop covers the area. */
function backdrop(b: Backdrop) {
  const area = { width: COVER.width, height: COVER.height - b.top };
  if (b.kind === "spotlight")
    return `<div class="spot" style="top:${b.top}px"></div>`;
  const src = pngSize(b.frame.file);
  const { crop } = b.frame;
  const k = Math.max(area.width / crop.width, area.height / crop.height);
  const left = area.width / 2 - (crop.x + crop.width / 2) * k;
  const top = area.height / 2 - (crop.y + crop.height / 2) * k;
  return `<div class="battle" style="top:${b.top}px"><img src="${url(b.frame.file)}" style="width:${src.width * k}px;height:${src.height * k}px;left:${left}px;top:${top}px${b.blur ? `;filter:blur(${b.blur}px)` : ""}"></div>
  <div class="edge" style="top:${b.top}px"></div>`;
}

const figure = (f: Figure, file: string) =>
  `<img class="fig" src="${url(file)}" style="left:${f.left}px;top:${f.bottom - f.height}px;height:${f.height}px" alt="">`;

const tag = (t: Tag) =>
  `<li><i style="background:${t.colour}"></i><b>${esc(t.label)}</b></li>`;

/** Shrinks a hook, punchline or name row that would run past the column, to fit it on one line. */
const FIT_SCRIPT = `<script>
// Measured in the page's own fonts, once they have loaded: a fallback's
// wider letters would shrink the words too far. make-covers.ts waits on it.
window.__fitted = Promise.all([
  document.fonts.load("400 100px Anton", "A"),
  document.fonts.load("800 30px Archivo", "A"),
]).then(() => document.fonts.ready).then(() => {
  for (const row of document.querySelectorAll(".tags")) {
    const names = [...row.querySelectorAll("b")];
    let size = parseFloat(getComputedStyle(names[0]).fontSize);
    while (row.scrollWidth > row.clientWidth && size > 30) {
      size -= 1;
      for (const b of names) b.style.fontSize = size + "px";
    }
  }
  for (const el of document.querySelectorAll("h1, .punch")) {
    const room = el.parentElement.clientWidth - (el.classList.contains("punch") ? 40 : 0);
    const text = el.matches("h1") ? el : el.firstElementChild;
    let size = parseFloat(getComputedStyle(text).fontSize);
    while (el.getBoundingClientRect().width > room && size > 40)
      text.style.fontSize = (size -= 2) + "px";
  }
});
</script>`;

const css = () => `
${POSTER_FONTS}
* { box-sizing: border-box; }
:root { --ink: ${token("--ink")}; --paper: ${token("--paper")}; font-synthesis: none; }
html, body { margin: 0; overflow: hidden; background: var(--ink); }
.page { position: relative; width: ${COVER.width}px; height: ${COVER.height}px; overflow: hidden; background: var(--colour); }
/* The Lobby's halftone (lobby.css), at this canvas's scale. */
.halftone { position: absolute; inset: 0; background: radial-gradient(circle, rgba(0,0,0,.16) 2.8px, transparent 3.6px) 0 0 / 18px 18px, var(--colour); }
/* A battle under Poster's slanted edge, an ink band along it. */
.battle { position: absolute; left: 0; right: 0; bottom: 0; overflow: hidden; clip-path: polygon(0 ${SLANT}px, 100% 0, 100% 100%, 0 100%); }
.battle img { position: absolute; display: block; max-width: none; }
.edge { position: absolute; left: 0; right: 0; height: ${SLANT + 16}px; margin-top: -8px; background: var(--ink); clip-path: polygon(0 ${SLANT}px, 100% 0, 100% 16px, 0 ${SLANT + 16}px); }
/* The fitting room's spotlight: cream light on the colour, a floor under it. */
.spot { position: absolute; left: -10%; right: -10%; bottom: 0; background: radial-gradient(60% 50% at 50% 46%, var(--paper) 0%, var(--paper) 62%, color-mix(in srgb, var(--paper) 40%, transparent) 72%, transparent 86%); }
.spot::after { content: ""; position: absolute; left: 34%; right: 34%; bottom: 3%; height: 9%; border-radius: 50%; background: radial-gradient(closest-side, rgba(0,0,0,.28), transparent); }
.fig { position: absolute; width: auto; filter: drop-shadow(12px 12px 0 rgba(0,0,0,.28)); }
.flow { position: absolute; left: ${KEEP.left}px; top: ${KEEP.top}px; width: ${KEEP.right - KEEP.left}px; display: flex; flex-direction: column; align-items: flex-start; gap: 24px; }
.brand { display: block; height: var(--brand-h); width: auto; }
.chips { display: flex; align-items: center; gap: 12px 18px; flex-wrap: wrap; }
.rarity { font: 800 30px/1 Archivo; text-transform: uppercase; letter-spacing: .06em; color: var(--ink); padding: 10px 16px; border: 4px solid var(--ink); }
.kicker { font: 800 30px/1.15 Archivo; text-transform: uppercase; letter-spacing: .05em; color: var(--ink); }
h1 { align-self: flex-start; margin: 0; padding-top: 6px; font: 400 150px/.95 Anton; text-transform: uppercase; color: var(--ink); white-space: nowrap; }
.punch { margin: -4px 0 0 14px; background: var(--ink); padding: 16px 32px 18px 26px; transform: skewX(-10deg); box-shadow: 10px 10px 0 rgba(0,0,0,.3); }
.punch span { display: block; transform: skewX(10deg); font: 400 76px/1.05 Anton; text-transform: uppercase; color: var(--paper); white-space: nowrap; }
.tags { display: flex; flex-wrap: nowrap; gap: 24px; width: 100%; margin: 0; padding: 0; list-style: none; }
.tags li { display: flex; align-items: center; gap: 10px; white-space: nowrap; }
.tags i { flex: none; width: 26px; height: 26px; border: 4px solid var(--ink); }
.tags b { font: 400 54px/1 Anton; text-transform: uppercase; color: var(--ink); }
`;

/** The cover's whole page; `figureFile` gives each figure's drawing. */
export function coverPage(c: Cover, figureFile: (f: Figure) => string): string {
  const brand = c.ribbon ? WORDMARK.ribbon : WORDMARK.plain;
  const chips = [
    c.rarity &&
      `<span class="rarity" style="background:${c.rarity.colour}">${esc(c.rarity.label)}</span>`,
    `<span class="kicker">${esc(c.kicker)}</span>`,
  ]
    .filter(Boolean)
    .join("");
  return `<!doctype html><meta charset="utf-8"><style>${css()}</style>
<div class="page" style="--colour:${c.colour};--brand-h:${c.ribbon ? 200 : 170}px">
  <div class="halftone"></div>
  ${backdrop(c.backdrop)}
  ${c.figures.map((f) => figure(f, figureFile(f))).join("\n  ")}
  <div class="flow">
    <img class="brand" data-keep="wordmark" src="${url(brand)}" alt="TussleTails">
    <div class="chips" data-keep="kicker">${chips}</div>
    <h1 data-keep="hook">${esc(c.hook)}</h1>
    ${c.accent ? `<div class="punch" data-keep="punchline"><span>${esc(c.accent)}</span></div>` : ""}
    ${c.tags.length ? `<ul class="tags" data-keep="names">${c.tags.map(tag).join("")}</ul>` : ""}
  </div>
</div>${FIT_SCRIPT}`;
}
