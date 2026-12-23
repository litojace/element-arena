// Reel A "Glow-up" for the 2.0 launch: each champion's drawing today, then
// its new look beside it, the same size on one feet line; then all 18 new
// looks; then where to play. Slow, one new thing at a time, fades only.
//   npx tsx scripts/instagram/glowup-art-2-0.ts      (the drawings)
//   STILLS=1 npx tsx scripts/instagram/glowup-reel-2-0.mjs   (storyboard)
//   npx tsx scripts/instagram/glowup-reel-2-0.mjs    (every frame, 30 fps)
// Frames go to instagram-clips/glowup-reel/; music: MUSIC_SONG=pvp-alt
// (music.spec.ts), the next song in the Reels' turn (docs/instagram.md).
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHARACTERS } from "../../packages/shared/src/index";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import { POSTER_FONTS } from "../shared/poster-fonts.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const url = (p) => "file://" + path.join(ROOT, p);
const OUT = path.join(ROOT, "instagram-clips/glowup-reel");
const [W, H] = [1080, 1920];
const FPS = 30;

const EL = {
  electric: "#ffd84a", fire: "#ff7a45", water: "#4fb3ff", aura: "#7fe7ff",
  light: "#fff1a8", psychic: "#c47dff", earth: "#c8955a", shadow: "#8a6bff",
  nature: "#7fcf6a",
};
const champ = (id) => ({ ...CHARACTERS[id], id, el: EL[CHARACTERS[id].element.toLowerCase()] });

/** The champions shown one by one (the rest appear in the closing grid). */
const FEATURED = ["pyranda", "tidefin", "glacelle", "sunbara", "mystowl"];
/** Seconds: the title, each champion, the grid, the end card. */
const TITLE = 3.5;
const BEAT = 4.5;
const GRID = 4.5;
const END = 3.5;
const FADE = 0.6;
const LENGTH = TITLE + FEATURED.length * BEAT + GRID + END;

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
/** 0 → 1 over FADE seconds from `from`. */
const rise = (t, from, d = FADE) => ease((t - from) / d);
/** Visible from `a` to `b`, fading in and out. */
const span = (t, a, b) => Math.min(rise(t, a), 1 - rise(t, b - FADE));

const LOGO = `<img class="mark" src="${url("apps/site/img/wordmark-ribbon.svg")}" alt="TussleTails">`;
const art = (id, look) => url(`instagram-clips/glowup/${id}-${look}.png`);
/** A drawing's size in pixels, from its PNG header. */
const size = (id, look) => {
  const png = readFileSync(path.join(ROOT, `instagram-clips/glowup/${id}-${look}.png`));
  return { w: png.readUInt32BE(16), h: png.readUInt32BE(20) };
};
/** Box each figure stands in, and where its feet are. */
const BOX = { w: 460, h: 700, feet: 1450 };
/** One height for both looks of a champion: the tallest that fits both. */
const pairHeight = (id) =>
  Math.min(
    BOX.h,
    ...["today", "new"].map((look) => {
      const { w, h } = size(id, look);
      return (BOX.w * h) / w;
    }),
  );

const CSS = `
${POSTER_FONTS}
* { box-sizing: border-box; }
:root { --ink: #0d0d0f; --hot: #ff2e4d; font-synthesis: none; }
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: var(--ink); }
.layer { position: absolute; inset: 0; }
.ink { background: radial-gradient(circle, rgba(255,255,255,.06) 2.8px, transparent 3.6px) 0 0 / 18px 18px, var(--ink); }
.field { background: radial-gradient(circle, rgba(0,0,0,.16) 2.8px, transparent 3.6px) 0 0 / 18px 18px, var(--el); }
.mark { position: absolute; left: 84px; top: 440px; height: 170px; }
h1 { position: absolute; left: 84px; right: 84px; margin: 0; font: 400 120px/1.12 Anton; text-transform: uppercase; color: #fff; }
h1 em { font-style: normal; color: var(--gold, #ffd84a); display: block; }
.chip { position: absolute; left: 92px; font: 800 34px/1 Archivo; text-transform: uppercase; letter-spacing: .14em; color: var(--ink); }
.plate { position: absolute; left: 84px; top: 300px; background: var(--ink); padding: 10px 40px; transform: skewX(-10deg); box-shadow: 10px 10px 0 rgba(0,0,0,.35); }
.plate span { display: block; transform: skewX(10deg); font: 400 132px/1.1 Anton; text-transform: uppercase; color: var(--el); }
.fig { position: absolute; bottom: ${H - BOX.feet}px; width: ${BOX.w}px; height: ${BOX.h}px; display: flex; align-items: flex-end; justify-content: center; }
.fig img { width: auto; }
.label { position: absolute; top: ${BOX.feet + 24}px; width: ${BOX.w}px; text-align: center; font: 400 52px/1.1 Anton; text-transform: uppercase; color: var(--ink); }
.label.old { opacity: .62; }
.grid { position: absolute; left: 84px; right: 84px; top: 640px; display: grid; grid-template-columns: repeat(6, 1fr); gap: 44px 8px; }
.grid img { width: 100%; height: 220px; object-fit: contain; object-position: center bottom; }
.play { position: absolute; left: 84px; top: 1140px; background: #ffd84a; padding: 18px 40px; transform: skewX(-10deg); box-shadow: 10px 10px 0 var(--hot); }
.play span { display: block; transform: skewX(10deg); font: 400 64px/1.1 Anton; text-transform: uppercase; color: var(--ink); }
p { position: absolute; left: 84px; right: 84px; margin: 0; font: 600 44px/1.3 Archivo; color: #d8d8de; }
`;

/** The whole picture at time t (seconds). */
function frame(t) {
  const parts = [`<div class="layer ink"></div>`];
  // 1. The title.
  const a = span(t, 0, TITLE + FADE);
  if (a > 0)
    parts.push(`<div class="layer" style="opacity:${a}">${LOGO}
<h1 style="top:760px;opacity:${rise(t, 0.4)}">Same squad.<em style="opacity:${rise(t, 1.4)}">New glow-up.</em></h1></div>`);
  // 2. One champion at a time: its name and today's look, then the new look.
  FEATURED.forEach((id, i) => {
    const c = champ(id);
    const from = TITLE + i * BEAT;
    const o = span(t, from, from + BEAT + FADE);
    if (o <= 0) return;
    const now = rise(t, from + 0.3);
    const next = rise(t, from + 1.8, 0.8);
    const tall = pairHeight(id);
    parts.push(`<div class="layer field" style="--el:${c.el};opacity:${o}">
<div class="plate" style="top:440px"><span>${c.name}</span></div>
<div class="chip" style="top:636px">${c.element}</div>
<div class="fig" style="left:50px;opacity:${now}"><img style="height:${tall}px" src="${art(id, "today")}"></div>
<div class="label old" style="left:50px;opacity:${0.62 * now}">Old look</div>
<div class="fig" style="left:570px;opacity:${next}"><img style="height:${tall}px" src="${art(id, "new")}"></div>
<div class="label" style="left:570px;opacity:${next}">New look</div></div>`);
  });
  // 3. All 18 new looks, a row at a time.
  const g0 = TITLE + FEATURED.length * BEAT;
  const g = span(t, g0, g0 + GRID + FADE);
  if (g > 0) {
    const ids = Object.keys(CHARACTERS);
    const cells = ids
      .map((id, k) => `<img style="opacity:${rise(t, g0 + 0.6 + Math.floor(k / 6) * 0.8)}" src="${art(id, "new")}">`)
      .join("");
    parts.push(`<div class="layer" style="opacity:${g}"><h1 style="top:440px;font-size:110px">All ${ids.length}.</h1><div class="grid">${cells}</div></div>`);
  }
  // 4. Where to play.
  const e0 = g0 + GRID;
  const e = rise(t, e0);
  if (e > 0)
    parts.push(`<div class="layer" style="opacity:${e}">${LOGO}
<h1 style="top:760px">Pick your main.</h1>
<p style="top:920px;opacity:${rise(t, e0 + 0.5)}">Free on the App Store and in your browser.</p>
<div class="play" style="opacity:${rise(t, e0 + 1)}"><span>Play free · link in bio</span></div></div>`);
  return `<!doctype html><meta charset="utf-8"><style>${CSS}</style>${parts.join("")}`;
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(
  process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {},
);
const page = await browser.newPage({ viewport: { width: W, height: H } });
const sheet = path.join(tmpdir(), "glowup-frame.html");
async function shoot(t, file) {
  writeFileSync(sheet, frame(t));
  await page.goto("file://" + sheet, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file, type: "jpeg", quality: 92 });
}
// Every word in the Reel's own fonts (one frame of each card).
const STILLS = {
  "1-title": 3.0,
  "2-pyranda-old": TITLE + 1.4,
  "3-pyranda-both": TITLE + 3.6,
  "4-tidefin-both": TITLE + BEAT + 3.6,
  "5-all-18": TITLE + FEATURED.length * BEAT + 4.0,
  "6-end": LENGTH - 0.3,
};
for (const [name, t] of Object.entries(STILLS)) {
  writeFileSync(sheet, frame(t));
  await page.goto("file://" + sheet, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await assertNoFontFallback(page, `glowup ${name}`);
  if (process.env.STILLS) await shoot(t, path.join(OUT, `still-${name}.jpg`));
}
if (!process.env.STILLS) {
  const n = Math.round(LENGTH * FPS);
  for (let f = 0; f < n; f++)
    await shoot(f / FPS, path.join(OUT, `${String(f).padStart(4, "0")}.jpg`));
}
console.log(`glow-up reel: ${LENGTH} s`);
await browser.close();
