/**
 * A cover as a page, in the game's Poster look (docs/ui-themes.md): the
 * colour of what it shows under the Lobby's halftone, the wordmark, the
 * hook in Anton capitals, the picture as a white clipping with a hard
 * shadow, and the names under it. Words are ink on the colour (no ink box
 * behind words that are only read), except the hook's punchline, which
 * sits on Poster's skewed ink plate in cream.
 *
 * Everything that matters is a column, centred in the safe zone (safe-zone.ts)
 * and carries `data-keep`, so make-covers.ts can check it stays there.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { POSTER_FONTS } from "../shared/poster-fonts.mjs";
import type { Cover, Frame, Tag } from "./covers";
import { COVER, KEEP } from "./safe-zone";
import { token } from "./tokens";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const url = (p: string) => "file://" + path.join(ROOT, p);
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

/** A PNG's or JPEG's size, from its header. */
export function imageSize(file: string) {
  const b = readFileSync(path.join(ROOT, file));
  if (b.toString("latin1", 1, 4) === "PNG")
    return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
  // JPEG: walk the markers to the frame header (SOF0 to SOF15, not DHT, JPG or DAC).
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) break;
    const marker = b[i + 1];
    if (
      marker >= 0xc0 &&
      marker <= 0xcf &&
      ![0xc4, 0xc8, 0xcc].includes(marker)
    )
      return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(
    `tiktok covers: can't read the size of ${file} (PNG or JPEG only)`,
  );
}

/**
 * The picture: the crop's middle at the window's middle, scaled so the crop
 * covers the window, whatever height the column leaves it (FIT_SCRIPT).
 */
function picture(frame: Frame, hero?: string) {
  const src = imageSize(frame.file);
  const crop = frame.crop ?? { x: 0, y: 0, ...src };
  const fit = [
    src.width,
    src.height,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
  ].join(",");
  const clip = `<div class="clip" data-keep="picture" style="--crop:${crop.width}/${crop.height}"><img data-fit="${fit}" src="${url(frame.file)}"></div>`;
  // The champion's own selection art, large, in front of the frame's corner.
  const art = hero
    ? `<img class="hero" data-keep="champion" src="${url(`apps/client/public/assets/fighters/${hero}/selection.svg`)}" alt="">`
    : "";
  return `<div class="stage${hero ? " has-hero" : ""}">${clip}${art}</div>`;
}

/**
 * Once the layout is known: shrinks a hook or punchline that would run
 * past the column to fit it, then places each cropped picture in its window.
 */
const FIT_SCRIPT = `<script>
for (const el of document.querySelectorAll("h1, .punch")) {
  const room = el.parentElement.clientWidth - (el.classList.contains("punch") ? 40 : 0);
  const text = el.matches("h1") ? el : el.firstElementChild;
  let size = parseFloat(getComputedStyle(text).fontSize);
  while (el.getBoundingClientRect().width > room && size > 40)
    text.style.fontSize = (size -= 2) + "px";
}
for (const img of document.querySelectorAll("img[data-fit]")) {
  const [sw, sh, x, y, cw, ch] = img.dataset.fit.split(",").map(Number);
  const win = img.parentElement.getBoundingClientRect();
  const w = win.width - 16, h = win.height - 16; // inside the white border
  const k = Math.max(w / cw, h / ch);
  Object.assign(img.style, {
    width: sw * k + "px", height: sh * k + "px",
    left: w / 2 - (x + cw / 2) * k + "px", top: h / 2 - (y + ch / 2) * k + "px",
  });
}
</script>`;

const tag = (t: Tag) =>
  `<li><i style="background:${t.colour}"></i><b>${esc(t.label)}</b><span>${esc(t.detail)}</span></li>`;

const css = () => `
${POSTER_FONTS}
* { box-sizing: border-box; }
:root { --ink: ${token("--ink")}; --paper: ${token("--paper")}; font-synthesis: none; }
html, body { margin: 0; overflow: hidden; background: var(--ink); }
.page { position: relative; width: ${COVER.width}px; height: ${COVER.height}px; overflow: hidden; background: var(--colour); }
/* The Lobby's halftone (lobby.css), at this canvas's scale. */
.halftone { position: absolute; inset: 0; background: radial-gradient(circle, rgba(0,0,0,.16) 2.8px, transparent 3.6px) 0 0 / 18px 18px, var(--colour); }
.halftone::after { content: ""; position: absolute; inset: 0; background: radial-gradient(60% 40% at 46% 50%, var(--colour) 30%, transparent 80%); }
.flow { position: absolute; left: ${KEEP.left}px; top: ${KEEP.top}px; width: ${KEEP.right - KEEP.left}px; height: ${KEEP.bottom - KEEP.top}px; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 26px; }
.brand { display: block; height: var(--brand-h); width: auto; }
.chips { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
.rarity { font: 800 30px/1 Archivo; text-transform: uppercase; letter-spacing: .06em; color: var(--ink); padding: 10px 16px; border: 4px solid var(--ink); }
.kicker { font: 800 30px/1.15 Archivo; text-transform: uppercase; letter-spacing: .05em; color: var(--ink); }
h1 { align-self: flex-start; margin: 0; padding-top: 6px; font: 400 var(--hook, 150px)/.95 Anton; text-transform: uppercase; color: var(--ink); white-space: nowrap; }
.punch { margin: -4px 0 0 14px; background: var(--ink); padding: 16px 32px 18px 26px; transform: skewX(-10deg); box-shadow: 10px 10px 0 rgba(0,0,0,.3); }
.punch span { display: block; transform: skewX(10deg); font: 400 var(--punch, 72px)/1.05 Anton; text-transform: uppercase; color: var(--paper); white-space: nowrap; }
.stage { position: relative; flex: none; width: calc(100% - 22px); }
.stage.has-hero { margin-bottom: 230px; }
/* A clipping, the Lobby's cards, in the crop's own shape. */
.clip { position: relative; width: 100%; aspect-ratio: var(--crop); overflow: hidden; background: var(--paper); border: 8px solid var(--paper); outline: 5px solid var(--ink); box-shadow: 16px 16px 0 rgba(0,0,0,.32); margin: 6px 0 10px; }
.clip img { position: absolute; display: block; max-width: none; }
.hero { position: absolute; left: 0; bottom: -250px; width: 56%; filter: drop-shadow(10px 10px 0 rgba(0,0,0,.32)); }
.tags { display: flex; flex-wrap: wrap; gap: 10px 30px; margin: 0; padding: 0; list-style: none; }
.tags li { display: flex; align-items: baseline; gap: 12px; }
.tags i { align-self: center; width: 26px; height: 26px; border: 4px solid var(--ink); }
.tags b { font: 400 44px/1 Anton; text-transform: uppercase; color: var(--ink); }
.tags span { font: 700 28px/1 Archivo; color: var(--ink); }
`;

/** The cover's whole page: its HTML document. */
export function coverPage(c: Cover): string {
  const brand = c.ribbon ? WORDMARK.ribbon : WORDMARK.plain;
  const chips = [
    c.rarity &&
      `<span class="rarity" style="background:${c.rarity.colour}">${esc(c.rarity.label)}</span>`,
    `<span class="kicker">${esc(c.kicker)}</span>`,
  ]
    .filter(Boolean)
    .join("");
  return `<!doctype html><meta charset="utf-8"><style>${css()}</style>
<div class="page" style="--colour:${c.colour};--brand-h:${c.ribbon ? 220 : 190}px">
  <div class="halftone"></div>
  <div class="flow">
    <img class="brand" data-keep="wordmark" src="${url(brand)}" alt="TussleTails">
    <div class="chips" data-keep="kicker">${chips}</div>
    <h1 data-keep="hook">${esc(c.hook)}</h1>
    ${c.accent ? `<div class="punch" data-keep="punchline"><span>${esc(c.accent)}</span></div>` : ""}
    ${picture(c.picture, c.hero)}
    ${c.tags.length ? `<ul class="tags" data-keep="names">${c.tags.map(tag).join("")}</ul>` : ""}
  </div>
</div>${FIT_SCRIPT}`;
}
