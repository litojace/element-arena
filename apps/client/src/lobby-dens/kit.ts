/**
 * What every den is drawn with (docs/lobby-dens.md): still Poster scenes in a
 * 1600×720 box, the wall meeting the floor at y 460, drawn to cover the stage
 * from the bottom (xMidYMax slice) so the floor always lies under the party.
 *
 * Colour: classes .w .wd .wh (wall, deep, light) and .wo .wo2 (wood, dark
 * wood) take the den's own palette (themes/poster/lobby-dens.css), and the
 * rest is fixed colours. Nothing in a den follows the shown fighter (owner,
 * 4 Dec): the top bar's band does.
 *
 * Motion: classes .den-sway, .den-flicker, .den-fall… (the same file), each
 * piece's start set by --d. The stylesheet stops all of it for Reduce motion,
 * Low graphics and the picker's thumbnails. No words in any den: it stands
 * behind the player's own UI in every language.
 */
import { handAngles } from "./hand-angles";

export { handAngles };
export const INK = "#0d0d0f",
  PAPER = "#f4ead5",
  GOLD = "#ffd65b",
  HOT = "#e0143a",
  MINT = "#57d977",
  SKY = "#a8e1f6";
/**
 * How far past its 1600×720 box a den is drawn: the Lobby's camera
 * (camera.ts DEN_BOUNDS) pulls back with a party and shows this much more
 * room, floor below and wall to the sides and above. Full-width pieces
 * (the wall, its bands, the floor) run from X0 to X1 (WIDE), the wall up to
 * Y0 and the floor down to Y1.
 */
export const X0 = -400,
  X1 = 2000,
  Y0 = -300,
  Y1 = 1000;
/** A full-width shape's x and width, X0 to X1. */
export const WIDE = `x="${X0}" width="${X1 - X0}"`;
/** An ink outline. */
export const K = `stroke="${INK}"`;

/**
 * A painted picture's place in the drawing (docs/lobby-dens.md, "Painted
 * layers").
 */
export type PaintRect = { x: number; y: number; w: number; h: number };
/**
 * What a den draws in ink where a painted picture `name` goes (a window's
 * old scenery): shown until that picture is baked, then taken out
 * (paint-build.ts withPaint), so the page never draws both.
 */
export const fallback = (name: string, markup: string) =>
  `<g data-fallback="${name}">${markup}</g><!--/fallback:${name}-->`;
/**
 * Where a den's painted picture `name` goes, between the pieces drawn
 * before and after it. Empty (draws nothing) until paint-build.ts fills in
 * the picture's URL.
 */
export const paintSlot = (name: string, r: PaintRect) =>
  `<image class="den-paint" data-paint="${name}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" preserveAspectRatio="none"/>`;

/** A repeatable pseudo-random run (mulberry32), so windows and stars stay put. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Round for markup: short numbers, smaller pages. */
export const n = (v: number) => Math.round(v * 10) / 10;

/** A moving piece: its class, and where its loop starts (a negative delay). */
/**
 * A piece's own tempo, 0.8 to 1.25 times its loop's (lobby-dens.css --s):
 * two flags, two flames or two wisps of steam never keep time together, so
 * a den never moves like clockwork (owner, 5 Dec: "tự nhiên hơn"). From the
 * piece's loop and start, so the same piece always keeps the same tempo.
 */
export function tempo(key: string) {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++)
    h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  return Math.round((0.8 + ((h >>> 0) % 1000) * 0.00045) * 100) / 100;
}
export const moves = (cls: string, delay = 0) =>
  `class="den-m ${cls}" style="--s:${tempo(`${cls} ${n(delay)}`)}${delay ? `;--d:${n(delay)}s` : ""}"`;

/**
 * Gradients and dots every den may use. Ids start with "den-" here; a den
 * put on the page gets its own prefix (index.ts), so two drawings (the stage
 * and a thumbnail) never share one.
 */
const DEFS = `<defs>
<pattern id="den-ht" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.7" fill="${INK}" fill-opacity=".16"/></pattern>
<pattern id="den-htl" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.6" fill="#fff" fill-opacity=".22"/></pattern>
<linearGradient id="den-top" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="220"><stop offset="0" stop-color="${INK}" stop-opacity=".32"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/></linearGradient>
<linearGradient id="den-floor" gradientUnits="userSpaceOnUse" x1="0" y1="460" x2="0" y2="${Y1}"><stop offset="0" stop-color="${INK}" stop-opacity=".28"/><stop offset=".058" stop-color="${INK}" stop-opacity=".04"/><stop offset=".481" stop-color="${INK}" stop-opacity=".22"/><stop offset="1" stop-color="${INK}" stop-opacity=".34"/></linearGradient>
<radialGradient id="den-vig" gradientUnits="userSpaceOnUse" cx="800" cy="253" r="1200" gradientTransform="matrix(1 0 0 .2875 0 180.3)"><stop offset=".55" stop-color="${INK}" stop-opacity="0"/><stop offset="1" stop-color="${INK}" stop-opacity=".3"/></radialGradient>
<radialGradient id="den-glow"><stop offset="0" stop-color="#fff6d8" stop-opacity=".75"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient>
<radialGradient id="den-fire"><stop offset="0" stop-color="#ffb347" stop-opacity=".55"/><stop offset="1" stop-color="#ff7a2f" stop-opacity="0"/></radialGradient>
<radialGradient id="den-tint"><stop offset="0" stop-color="${GOLD}" stop-opacity=".55"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient>
<linearGradient id="den-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fcdf0"/><stop offset="1" stop-color="#d6f1fb"/></linearGradient>
<linearGradient id="den-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fa6c9"/><stop offset="1" stop-color="#5fd0e0"/></linearGradient>
<linearGradient id="den-night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14152e"/><stop offset=".7" stop-color="#2c2453"/><stop offset="1" stop-color="#4a3470"/></linearGradient>
<linearGradient id="den-snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b7fb8"/><stop offset="1" stop-color="#a9c6e8"/></linearGradient>
<linearGradient id="den-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d8" stop-opacity=".5"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></linearGradient>
<linearGradient id="den-holo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GOLD}" stop-opacity="0"/><stop offset="1" stop-color="${GOLD}" stop-opacity=".4"/></linearGradient>
</defs>`;
/**
 * A den's own colours, for the classes .w .wd .wh (wall, deep, light) and
 * .wo .wo2 (wood, dark wood) in themes/poster/lobby-dens.css. A den is a
 * place, so wood stays wood whoever stands in it. The fighter's colour is
 * the top bar's band and the stage's, never the drawing's (owner, 4 Dec).
 */
export type Palette = {
  w: string;
  wd: string;
  wh: string;
  wo: string;
  wo2: string;
};
/**
 * The ink pen's width: every ink line is drawn at this share of the width
 * its piece names (owner, 5 Dec: the dens looked drawn with too thick a
 * pen; of 100%, 70% and 50% side by side they chose 60%). One number for
 * every den, so a new piece is drawn at the old widths and comes out
 * matching. Only ink lines: white shines, coloured lines and the ink
 * filled in as shapes keep their size.
 */
export const INK_LINE = 0.6;
const INK_STROKE = `stroke="${INK}"`;
const widthOf = (tag: string) =>
  Number(tag.match(/stroke-width="([\d.]+)"/)?.[1] ?? 1);
const GEOMETRY =
  /^(d|cx|cy|r|rx|ry|x|y|x1|y1|x2|y2|width|height|points|transform)$/;
/** A tag's shape (its kind and where it lies), its paint aside. */
const shapeOf = (tag: string) =>
  `${tag.match(/^<(\w+)/)![1]} ${[...tag.matchAll(/ ([\w-]+)="([^"]*)"/g)]
    .filter(([, name]) => GEOMETRY.test(name))
    .map(([, name, value]) => `${name}=${value}`)
    .join(" ")}`;
/**
 * Each tag drawn with an ink line gets its stroke-width times INK_LINE. An
 * ink line laid under a coloured line of the same shape (a rope, a band, a
 * neon tube, a wreath) is that line's outline: only the ink showing past it thins,
 * so the outline stays round the colour instead of vanishing under it.
 */
export function thinInk(markup: string) {
  const tags = [...markup.matchAll(/<[a-zA-Z][^>]*>/g)];
  let out = "";
  let at = 0;
  tags.forEach(({ 0: tag, index }, i) => {
    if (!tag.includes(INK_STROKE) || !/stroke-width="/.test(tag)) return;
    const w = widthOf(tag);
    const next = tags[i + 1]?.[0];
    const inner =
      next &&
      shapeOf(next) === shapeOf(tag) &&
      !next.includes(INK_STROKE) &&
      / stroke="/.test(next)
        ? widthOf(next)
        : 0;
    const thin = inner < w ? inner + (w - inner) * INK_LINE : w * INK_LINE;
    out +=
      markup.slice(at, index) +
      tag.replace(/stroke-width="[\d.]+"/, `stroke-width="${n(thin)}"`);
    at = index! + tag.length;
  });
  return out + markup.slice(at);
}
export const svg = (inner: string, c: Palette) =>
  `<svg viewBox="0 0 1600 720" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false" style="--den-w:${c.w};--den-wd:${c.wd};--den-wh:${c.wh};--den-wo:${c.wo};--den-wo2:${c.wo2}">${DEFS}${thinInk(inner)}</svg>`;
/**
 * The floor itself, flat under the party: planks, tiles, sand, a rug, a mat,
 * sunlight on it. Everything else that stands on the floor stands behind
 * the party (owner, 4 Dec: "đặt items ở đằng phía sau lưng"), its foot at
 * or above y 500, where a phone shows the fighters' feet; see `placed`.
 * `lobby-dens.spec.ts` holds every den to it.
 */
export const ground = (markup: string) => `<g class="den-ground">${markup}</g>`;
export const shadow = (cx: number, cy: number, rx: number, ry = rx * 0.18) =>
  `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${INK}" opacity=".2"/>`;
/** A wall clock whose second hand goes round. */
/**
 * A wall clock that keeps the player's own time (owner, 4 Dec: "the clock
 * follows the player's device"). Its hands are drawn pointing at 12 and
 * turned by their transform: to the time now when the den is drawn, then
 * each second by index.ts (setClocks), which reads the device's clock.
 * The second hand hides when nothing moves (Reduce motion, Low graphics,
 * a thumbnail: themes/poster/lobby-dens.css).
 */
export function clock(x: number, y: number, r: number, now = new Date()) {
  let ticks = "";
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2,
      big = i % 5 === 0,
      r0 = r * (big ? 0.7 : 0.78);
    ticks += `<path d="M${n(x + Math.sin(a) * r0)} ${n(y - Math.cos(a) * r0)}L${n(x + Math.sin(a) * r * 0.84)} ${n(y - Math.cos(a) * r * 0.84)}" ${K} stroke-width="${big ? (i % 15 ? 2.6 : 4) : 1.2}"/>`;
  }
  const at = handAngles(now),
    hand = (h: "h" | "m" | "s", body: string) =>
      `<g class="den-hand${h === "s" ? " den-sec" : ""}" data-hand="${h}" data-c="${x} ${y}" transform="rotate(${n(at[h])} ${x} ${y})">${body}</g>`;
  return `${shadow(x + 6, y + 8, r, r)}<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${n(r * 0.88)}" fill="${PAPER}"/><circle cx="${x}" cy="${y}" r="${n(r * 0.88)}" fill="url(#den-ht)" opacity=".5"/>${ticks}${hand("h", `<path d="M${x} ${n(y + r * 0.12)}V${n(y - r * 0.44)}" ${K} stroke-width="${n(Math.max(4, r * 0.13))}" stroke-linecap="round"/>`)}${hand("m", `<path d="M${x} ${n(y + r * 0.14)}V${n(y - r * 0.66)}" ${K} stroke-width="${n(Math.max(3, r * 0.08))}" stroke-linecap="round"/>`)}${hand("s", `<path d="M${x} ${n(y + r * 0.2)}V${n(y - r * 0.72)}" stroke="${HOT}" stroke-width="2" stroke-linecap="round"/>`)}<circle cx="${x}" cy="${y}" r="${n(Math.max(3, r * 0.09))}" fill="${HOT}" ${K} stroke-width="1.5"/><path d="M${n(x - r * 0.62)} ${n(y - r * 0.5)} A ${n(r * 0.8)} ${n(r * 0.8)} 0 0 1 ${n(x - r * 0.1)} ${n(y - r * 0.8)}" fill="none" stroke="#fff" stroke-width="${n(Math.max(2, r * 0.08))}" opacity=".7" stroke-linecap="round"/>`;
}
/** A soft leaf, for canopies and hanging plants. */
export const leaf = (x: number, y: number, s: number, c: string) =>
  `<path d="M${n(x)} ${n(y)}c${n(18 * s)} ${n(-26 * s)} ${n(48 * s)} ${n(-26 * s)} ${n(64 * s)} 0 ${n(-16 * s)} ${n(26 * s)} ${n(-46 * s)} ${n(26 * s)} ${n(-64 * s)} 0Z" fill="${c}" ${K} stroke-width="3"/>`;
/**
 * Things falling through a window or a room (snow, petals): two copies of the
 * same run, one a height above the other, sliding down together, so the loop
 * never shows a seam.
 */
export function falling(
  pieces: string,
  height: number,
  seconds: number,
  cls = "den-fall",
) {
  return `<g class="den-m ${cls}" style="--fall:${height}px;--t:${seconds}s">${pieces}<g transform="translate(0 ${-height})">${pieces}</g></g>`;
}
