// Reel A "Glow-up" for the 2.0 launch: each champion alive (the game's idle,
// then its Victory), today's look big, then the new one on the same spot
// while today's shrinks into the corner; all 18; where to play. Fades and a
// soft light sweep only, no flash; one feet line; words clear of
// Instagram's buttons (right) and caption (bottom).
//   glowup.spec.ts, on both casts                     (the live recordings)
//   npx tsx scripts/instagram/glowup-art-2-0.ts      (the grid's drawings)
//   STILLS=1 npx tsx scripts/instagram/glowup-reel-2-0.mjs   (storyboard)
//   npx tsx scripts/instagram/glowup-reel-2-0.mjs    (every frame, 30 fps)
// Frames go to instagram-clips/glowup-reel/; music: MUSIC_SONG=pvp-alt
// (music.spec.ts), the next song in the Reels' turn (docs/instagram.md).
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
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

/** The champions, one at a time (only those whose arms stay in 2.0; LEAD,
 * 23 Dec). The first opens the Reel. */
const FEATURED = ["pyranda", "mystowl", "sunbara", "halcyra", "duskveil"];
/** Those whose beat ends back on the idle (LEAD, 23 Dec: Duskveil's Victory
 * fades it to a ghost at the end). */
const END_ON_IDLE = ["duskveil"];
/** Seconds: each champion, the grid of all 18, the end card. */
const BEAT = 3;
const GRID = 4;
const END = 2.5;
const FADE = 0.6;
/** How long the new look takes to come in over today's (GLOWUP_SWAP, s):
 * shorter keeps the two faces from showing through each other. */
const SWAP = Number(process.env.GLOWUP_SWAP ?? 0.35);
const LENGTH = FEATURED.length * BEAT + GRID + END;

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
/** 0 → 1 over `d` seconds from `from`. */
const rise = (t, from, d = FADE) => ease((t - from) / d);

const LOGO = `<img class="mark" src="${url("apps/site/img/wordmark-ribbon.svg")}" alt="TussleTails">`;
/** A recorded frame (glowup.spec.ts): 1400 x 1800 px (700 x 900 at 2x). */
const CLIP = { w: 1400, h: 1800 };
/** Each recording's ground (its shadow's bottom) and middle in its first frame,
 * so every figure stands on one line whatever its stage lift. */
const ANCHORS = JSON.parse(
  execFileSync("python3", ["-c", `
import json, os, sys
import numpy as np
from PIL import Image
root = sys.argv[1]; out = {}
for d in sorted(os.listdir(root)):
    a = np.asarray(Image.open(os.path.join(root, d, "000.png")))[..., 3]
    ys, xs = np.nonzero(a > 128)
    # The ground is the bottom of the shadow (faint), under a floating one.
    ground = int(np.nonzero(a > 24)[0].max())
    # The highest any frame reaches (ears, feathers, a jump): so a big
    # figure can be kept clear of the name plate.
    top = min(
        int(np.nonzero(np.asarray(Image.open(os.path.join(root, d, f)))[..., 3] > 24)[0].min())
        for f in sorted(os.listdir(os.path.join(root, d))) if f[:3].isdigit()
    )
    out[d] = {"feet": ground, "mid": int((xs.min() + xs.max()) / 2), "top": top}
print(json.dumps(out))`, path.join(ROOT, "instagram-clips/glowup-live")], { encoding: "utf8" }),
);
const clipFrames = (id, look) =>
  readdirSync(path.join(ROOT, `instagram-clips/glowup-live/${id}-${look}`))
    .filter((f) => /^\d{3}\.png$/.test(f)).length;
/** When the Victory starts in each recording (frame), from marks.json. */
const victoryAt = (id, look) => {
  const { fps, marks } = JSON.parse(
    readFileSync(path.join(ROOT, `instagram-clips/glowup-live/${id}-${look}/marks.json`), "utf8"),
  );
  return Math.round((Object.fromEntries(marks).victory * fps) / 1000);
};
/** Frame `n` of a recording; idle frames go back and forth so a long idle
 * never jumps. */
const idleFrame = (id, look, n) => {
  const len = victoryAt(id, look);
  const k = ((n % (2 * len - 2)) + 2 * len - 2) % (2 * len - 2);
  return k < len ? k : 2 * len - 2 - k;
};
const frameUrl = (id, look, n) =>
  url(`instagram-clips/glowup-live/${id}-${look}/${String(Math.min(n, clipFrames(id, look) - 1)).padStart(3, "0")}.png`);

/** Where figures stand: one feet line, clear of Instagram's caption. */
const FEET = 1380;
/** Where a recording's frame goes for its middle at x and feet on FEET. */
const place = (clip, x, k) => {
  const { feet, mid } = ANCHORS[clip];
  return `left:${x - mid * k}px;top:${FEET - feet * k}px;width:${CLIP.w * k}px;height:${CLIP.h * k}px;`;
};
/** A figure: frame `src` of recording `clip`, scaled by `k`. */
const figure = (clip, src, x, k, extra = "") =>
  `<img class="fig" style="${place(clip, x, k)}${extra}" src="${src}">`;
/** Big: about 60% of the width (a figure is about 700 of the clip's 1400). */
const BIG = 0.9;
/** The lowest a big figure's top may come: under the name plate and its
 * element, with air (owner's clearance rule; Mystowl's feather). */
const CLEAR = 500;
/** A champion's big size: BIG, or less if its tallest frame (either look)
 * would reach CLEAR. Both looks share it, so they stay one size. */
const bigFor = (id) =>
  Math.min(
    BIG,
    ...["today", "new"].map((look) => {
      const { feet, top } = ANCHORS[`${id}-${look}`];
      return (FEET - CLEAR) / (feet - top);
    }),
  );
const SMALL = 0.36;

const CSS = `
${POSTER_FONTS}
* { box-sizing: border-box; }
:root { --ink: #0d0d0f; --hot: #ff2e4d; font-synthesis: none; }
html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: var(--ink); }
.layer { position: absolute; inset: 0; overflow: hidden; }
.ink { background: radial-gradient(circle, rgba(255,255,255,.06) 2.8px, transparent 3.6px) 0 0 / 18px 18px, var(--ink); }
.field { background: radial-gradient(circle, rgba(0,0,0,.16) 2.8px, transparent 3.6px) 0 0 / 18px 18px, var(--el); }
.fig { position: absolute; }
.sweep { position: absolute; -webkit-mask-size: 100% 100%; mask-size: 100% 100%; background: linear-gradient(100deg, transparent 35%, rgba(255,255,255,.55) 50%, transparent 65%) no-repeat; background-size: 300% 100%; mix-blend-mode: screen; }
.mark { position: absolute; left: 84px; top: 250px; height: 140px; }
h1 { position: absolute; left: 84px; right: 140px; margin: 0; font: 400 108px/1.12 Anton; text-transform: uppercase; color: #fff; }
.chip { position: absolute; left: 92px; font: 800 34px/1 Archivo; text-transform: uppercase; letter-spacing: .14em; color: var(--ink); }
.plate { position: absolute; left: 84px; top: 250px; background: var(--ink); padding: 10px 40px; transform: skewX(-10deg); box-shadow: 10px 10px 0 rgba(0,0,0,.35); }
.plate span { display: block; transform: skewX(10deg); font: 400 120px/1.1 Anton; text-transform: uppercase; color: var(--el); }
.say { position: absolute; left: 84px; right: 140px; margin: 0; font: 400 96px/1.12 Anton; text-transform: uppercase; color: var(--ink); }
.label { position: absolute; top: ${FEET + 24}px; text-align: center; font: 400 46px/1.1 Anton; text-transform: uppercase; color: var(--ink); transform: translateX(-50%); white-space: nowrap; }
.grid { position: absolute; left: 60px; right: 120px; top: 430px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px 0; }
.grid img { width: 100%; height: 300px; object-fit: contain; object-position: center bottom; }
.play { position: absolute; left: 84px; top: 740px; background: #ffd65b; padding: 18px 56px; transform: skewX(-10deg); box-shadow: 10px 10px 0 var(--hot); }
.play span { display: block; transform: skewX(10deg); font: 400 64px/1.1 Anton; text-transform: uppercase; color: var(--ink); white-space: nowrap; }
p { position: absolute; left: 84px; right: 140px; margin: 0; font: 600 44px/1.3 Archivo; color: #d8d8de; }
`;

/** One champion's 3 s: today's look alive, big; the new look comes in on
 * the same spot (crossfade and a soft light sweep, no flash) and plays its
 * Victory; then today's look shows again, small and dimmed, in the corner. */
function beat(id, t, first) {
  const c = champ(id);
  const n = Math.round(t * FPS);
  const swap = first ? 1.0 : 0.8; // when the new look starts coming in
  const into = rise(t, swap, SWAP); // 0 → 1 over SWAP
  const corner = rise(t, swap + SWAP, 0.4); // then the old one, small
  // The new look's recording: idle until the swap ends, then its Victory.
  const v = victoryAt(id, "new");
  const nNew = t < swap + SWAP ? idleFrame(id, "new", n) : v + Math.round((t - swap - SWAP) * FPS);
  const nOld = idleFrame(id, "today", n);
  const big = first ? BIG : bigFor(id);
  const X = 625; // the big figure's middle, clear of the corner
  const CX = 195; // the corner's
  const oldBig = figure(`${id}-today`, frameUrl(id, "today", nOld), X, big, `opacity:${1 - into}`);
  const oldSmall = figure(`${id}-today`, frameUrl(id, "today", nOld), CX, SMALL, `opacity:${0.7 * corner};filter:saturate(.6)`);
  // A Victory that ends badly for a still (Duskveil fades to a ghost):
  // the beat ends back on the idle, crossfaded.
  const back = END_ON_IDLE.includes(id) ? rise(t, BEAT - 0.7, 0.3) : 0;
  const fresh =
    figure(`${id}-new`, frameUrl(id, "new", nNew), X, big, `opacity:${into * (1 - back)}`) +
    (back > 0 ? figure(`${id}-new`, frameUrl(id, "new", idleFrame(id, "new", n)), X, big, `opacity:${back}`) : "");
  // The sweep: a soft light band across the new figure only (masked to it).
  const src = frameUrl(id, "new", nNew);
  const sweep = into > 0 && into < 1
    ? `<div class="sweep" style="${place(`${id}-new`, X, big)}-webkit-mask-image:url('${src}');mask-image:url('${src}');background-position:${100 - 100 * into}% 0;opacity:${Math.sin(Math.PI * into) * 0.8}"></div>`
    : "";
  const words = first
    ? `<h1 style="top:250px">Same squad.</h1><h1 style="top:371px;color:var(--ink);opacity:${rise(t, swap + 0.2)}">New glow-up.</h1>`
    : `<div class="plate"><span>${c.name}</span></div><div class="chip" style="top:430px">${c.element}</div>`;
  const labels = `<div class="label" style="left:${CX}px;opacity:${0.7 * corner}">Old look</div><div class="label" style="left:${X}px;opacity:${rise(t, swap + 0.3)}">New look</div>`;
  return `<div class="layer field" style="--el:${c.el}">${oldBig}${oldSmall}${fresh}${sweep}${words}${labels}</div>`;
}

/** The whole picture at time t (seconds). */
function frame(t) {
  const parts = [`<div class="layer ink"></div>`];
  FEATURED.forEach((id, i) => {
    const from = i * BEAT;
    if (t < from || t >= from + BEAT + FADE) return;
    // Each beat fades in over the one before (the first is there at once).
    const o = i === 0 ? 1 : rise(t, from);
    parts.push(`<div class="layer" style="opacity:${o}">${beat(id, t - from, i === 0)}</div>`);
  });
  // All 18 new looks: two pages of nine, 3 a row, 2 s each (stills here;
  // the live idles once every champion's 2.0 arms are final). Mossloth is
  // on the second page, with its line.
  const g0 = FEATURED.length * BEAT;
  const ids = Object.keys(CHARACTERS);
  [ids.slice(0, 9), ids.slice(9)].forEach((page, p) => {
    const from = g0 + p * (GRID / 2);
    if (t < from || t >= from + GRID / 2 + FADE) return;
    const cells = page
      .map((id, k) => `<img style="opacity:${rise(t, from + 0.15 + Math.floor(k / 3) * 0.25, 0.4)}" src="${url(`instagram-clips/glowup/${id}-new.png`)}">`)
      .join("");
    const words =
      p === 0
        ? `<h1 style="top:250px;font-size:84px">All ${ids.length} got a glow-up.</h1>`
        : `<h1 style="top:250px;font-size:84px;opacity:${1 - rise(t, from + 0.9, 0.3)}">All ${ids.length} got a glow-up.</h1><h1 style="top:250px;font-size:84px;opacity:${rise(t, from + 1.0, 0.3)}">Even Mossloth woke up.</h1>`;
    parts.push(`<div class="layer" style="opacity:${rise(t, from)}"><div class="layer ink"></div>${words}<div class="grid">${cells}</div></div>`);
  });
  // Where to play.
  const e0 = g0 + GRID;
  if (t >= e0)
    parts.push(`<div class="layer" style="opacity:${rise(t, e0)}"><div class="layer ink"></div>${LOGO}
<h1 style="top:470px">Pick your main.</h1>
<p style="top:620px">Free on the App Store and in your browser.</p>
<div class="play"><span>Play free · link in bio</span></div>
${FEATURED.map((id, i) => figure(`${id}-new`, frameUrl(id, "new", idleFrame(id, "new", Math.round(t * FPS) + i * 9)), 165 + i * 182, 0.25)).join("")}</div>`);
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
  "1-open-old": 0.5,
  "2-open-swap": 1.0 + SWAP / 2,
  "3-open-victory": 2.4,
  "4-mystowl-old": BEAT + 0.6,
  "5-mystowl-new": BEAT + 2.6,
  "6-duskveil-new": 4 * BEAT + 2.0,
  "6b-duskveil-end": 4 * BEAT + 2.8,
  "7-all-18-a": FEATURED.length * BEAT + 1.5,
  "8-all-18-b-mossloth": FEATURED.length * BEAT + 3.7,
  "9-end": LENGTH - 0.3,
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
