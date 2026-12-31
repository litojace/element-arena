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
 * A painted picture's place in the drawing (paint-kit.ts, docs/lobby-dens.md
 * "Painted layers"). The wall runs from the ceiling to its foot at 460, the
 * floor from there down, each the whole width the camera can show.
 */
export type PaintRect = { x: number; y: number; w: number; h: number };
export const WALL_RECT: PaintRect = { x: X0, y: Y0, w: X1 - X0, h: 460 - Y0 };
/**
 * A still prop drawn in ink, to be repainted (paint-kit.ts bakeMarkups,
 * docs/lobby-dens.md "Painted props"): index.ts measures it, paints it
 * into a picture with a thin warm line and soft light and shade, and puts
 * the picture where the markup was. The markup stays as it is where no
 * canvas can bake it. Never a moving piece (.den-m) inside: it would
 * freeze. `dense` is its density, times the den's.
 */
export const bake = (name: string, markup: string, dense = 1.25) =>
  `<g data-bake="${name}" data-dense="${dense}">${markup}</g><!--/bake:${name}-->`;
/**
 * What a den draws in ink where a painted picture `name` goes (a window's
 * old scenery): shown until that picture is baked, then taken out
 * (index.ts withPaint), so the page never draws both.
 */
export const fallback = (name: string, markup: string) =>
  `<g data-fallback="${name}">${markup}</g><!--/fallback:${name}-->`;
/**
 * Light laid over a scene in see-through white or gold: a glare on a
 * window's glass, the sun's patch on the floor, frost on a pane. The class
 * keeps the piece drawn as it is (paint-kit.ts autoPaint leaves alone what
 * carries a class of its own): repainted, a see-through piece takes a
 * prop's shade right through and turns into a grey blot, a dark bar across
 * the sun it should be a glint of. Put it on the shape itself, not a group.
 */
export const LIT = `class="den-lit"`;
export const FLOOR_RECT: PaintRect = { x: X0, y: 460, w: X1 - X0, h: Y1 - 460 };
/**
 * Where a den's painted picture `name` goes, between the pieces drawn
 * before and after it. Empty (draws nothing) until index.ts fills in the
 * baked picture's URL; without a canvas the den keeps its flat colours.
 */
export const paintSlot = (name: string, r: PaintRect) =>
  `<image class="den-paint" data-paint="${name}" x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" preserveAspectRatio="none"/>`;

/**
 * A thing that stands on the floor in a modeled picture (docs/lobby-dens.md,
 * "Dens modeled in Blender"): nothing drawn, only the room it takes, so the
 * tests still see that the party stands clear of it.
 */
export const standsIn = (x: number, y: number, w: number, h: number) =>
  `<rect class="den-prop" x="${x}" y="${y}" width="${w}" height="${h}" fill="none"/>`;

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

/** The ceiling's shadow and the corners. */
export const wallShade = `<rect ${WIDE} y="${Y0}" height="${220 - Y0}" fill="url(#den-top)"/><rect ${WIDE} y="${Y0}" height="${460 - Y0}" fill="url(#den-vig)"/>`;
/**
 * The floor itself, flat under the party: planks, tiles, sand, a rug, a mat,
 * sunlight on it. Everything else that stands on the floor stands behind
 * the party (owner, 4 Dec: "đặt items ở đằng phía sau lưng"), its foot at
 * or above y 500, where a phone shows the fighters' feet; see `placed`.
 * `lobby-dens.spec.ts` holds every den to it.
 */
export const ground = (markup: string) => `<g class="den-ground">${markup}</g>`;
/**
 * A prop moved back to the wall: its markup, drawn with its foot at `from`,
 * stands with its foot at `to`, `s` times its size (a little smaller, being
 * further away). Its shadow and motion come with it. One standing on the
 * floor (its foot at 470 or lower) is a .den-prop: the Lobby's camera keeps
 * every fighter clear of it (lobby-floor-camera.spec.ts), so it stands at
 * x < 180 or x > 1440, past where a party of four stands.
 */
export const placed = (
  markup: string,
  from: readonly [number, number],
  to: readonly [number, number],
  s = 1,
) =>
  `<g${to[1] >= 470 ? ' class="den-prop"' : ""} transform="translate(${n(to[0] - s * from[0])} ${n(to[1] - s * from[1])})${s === 1 ? "" : ` scale(${s})`}">${markup}</g>`;
/** The floor's depth and the wall's foot. */
export const floorShade = ground(
  `<rect ${WIDE} y="460" height="${Y1 - 460}" fill="url(#den-floor)"/><path d="M${X0} 460H${X1}" ${K} stroke-width="8"/>`,
);
export const shadow = (cx: number, cy: number, rx: number, ry = rx * 0.18) =>
  `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${INK}" opacity=".2"/>`;

/** A string of flags, each swinging a little on its own. */
export function pennants(
  x0: number,
  x1: number,
  y: number,
  sag: number,
  count: number,
) {
  let s = `<path d="M${x0} ${y} Q ${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}" fill="none" ${K} stroke-width="3"/>`;
  const cols = [PAPER, HOT, INK, GOLD, SKY];
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count,
      x = n(x0 + (x1 - x0) * t),
      yy = n(y + 4 * sag * t * (1 - t));
    s += `<g ${moves("den-sway", -i * 0.37)}><path d="M${x - 22} ${yy - 2} L${x + 22} ${yy + 2} L${x} ${yy + 46} Z" fill="${cols[i % 5]}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M${x - 8} ${yy + 4} L${x + 2} ${yy + 6} L${x - 3} ${yy + 22} Z" fill="#fff" opacity=".35"/></g>`;
  }
  return s;
}
/** A string of bulbs; `twinkle` makes them breathe one after another. */
export function bulbs(
  x0: number,
  x1: number,
  y: number,
  sag: number,
  count: number,
  cols = [GOLD, PAPER, "#ff9d8a"],
  twinkle = false,
) {
  let s = `<path d="M${x0} ${y} Q ${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}" fill="none" ${K} stroke-width="3"/>`;
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count,
      x = n(x0 + (x1 - x0) * t),
      yy = n(y + 4 * sag * t * (1 - t) + 16);
    const glow = `<circle cx="${x}" cy="${yy}" r="30" fill="url(#den-glow)"/>`;
    s += `${twinkle ? `<g ${moves("den-twinkle", -i * 0.43)}>${glow}</g>` : glow}<rect x="${x - 5}" y="${yy - 16}" width="10" height="8" fill="${INK}"/><circle cx="${x}" cy="${yy}" r="10" fill="${cols[i % cols.length]}" ${K} stroke-width="3"/><circle cx="${x - 3}" cy="${yy - 3}" r="3" fill="#fff" opacity=".8"/>`;
  }
  return s;
}
/** A wall clock's three hands, for a face that is drawn or modeled. */
export function clockHands(x: number, y: number, r: number, now = new Date()) {
  const at = handAngles(now),
    hand = (h: "h" | "m" | "s", body: string) =>
      `<g class="den-hand${h === "s" ? " den-sec" : ""}" data-hand="${h}" data-c="${x} ${y}" transform="rotate(${n(at[h])} ${x} ${y})">${body}</g>`;
  return `${hand("h", `<path d="M${x} ${n(y + r * 0.12)}V${n(y - r * 0.44)}" ${K} stroke-width="${n(Math.max(4, r * 0.13))}" stroke-linecap="round"/>`)}${hand("m", `<path d="M${x} ${n(y + r * 0.14)}V${n(y - r * 0.66)}" ${K} stroke-width="${n(Math.max(3, r * 0.08))}" stroke-linecap="round"/>`)}${hand("s", `<path d="M${x} ${n(y + r * 0.2)}V${n(y - r * 0.72)}" stroke="${HOT}" stroke-width="2" stroke-linecap="round"/>`)}<circle cx="${x}" cy="${y}" r="${n(Math.max(3, r * 0.09))}" fill="${HOT}" ${K} stroke-width="1.5"/><path d="M${n(x - r * 0.62)} ${n(y - r * 0.5)} A ${n(r * 0.8)} ${n(r * 0.8)} 0 0 1 ${n(x - r * 0.1)} ${n(y - r * 0.8)}" fill="none" stroke="#fff" stroke-width="${n(Math.max(2, r * 0.08))}" opacity=".7" stroke-linecap="round"/>`;
}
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
  return `${shadow(x + 6, y + 8, r, r)}<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${n(r * 0.88)}" fill="${PAPER}"/><circle cx="${x}" cy="${y}" r="${n(r * 0.88)}" fill="url(#den-ht)" opacity=".5"/>${ticks}${clockHands(x, y, r, now)}`;
}
/** A potted plant; its leaves sway a little. */
export function plant(x: number, y: number, scale = 1, pot = HOT, delay = 0) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">${shadow(0, 0, 50)}<g ${moves("den-sway-slow den-from-foot", delay)}>
<path d="M-6 -86c-30-30-70-30-80-60 34-6 66 14 80 44" fill="#5fae5a" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="M4 -90c20-40 60-60 90-56-6 34-40 52-86 62" fill="#7cc46a" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="M0 -84c-4-50 10-90 30-110 14 30 6 70-24 110" fill="#8fd27a" ${K} stroke-width="4" stroke-linejoin="round"/></g>
<path d="M-40 -80h80l-12 80h-56Z" fill="${pot}" ${K} stroke-width="5" stroke-linejoin="round"/><rect x="-46" y="-92" width="92" height="16" fill="${pot}" ${K} stroke-width="5"/><path d="M-30 -70l6 60" stroke="#fff" stroke-width="5" opacity=".35"/></g>`;
}
/** Planks running away from you, in the den's wood. */
export function woodFloor(seed: number, base = "wo") {
  const r = rng(seed);
  let s = `<rect class="${base}" ${WIDE} y="460" height="${Y1 - 460}"/>`;
  // Seams run from the wall straight at you, on past the old box's edge.
  const wide = (Y1 - 460) / 260;
  for (let i = -19; i <= 19; i++)
    s += `<path d="M${800 + i * 66} 460 L${n(800 + i * (66 + 170 * wide))} ${Y1}" ${K} stroke-opacity=".22" stroke-width="3"/>`;
  for (let i = -12; i <= 12; i++) {
    const y = 480 + r() * 200,
      t = (y - 460) / 260,
      w = 66 + 170 * t,
      x = 800 + i * w + w * 0.15;
    s += `<path d="M${n(x)} ${n(y)}h${n(w * 0.5)}" stroke="#fff" stroke-opacity=".14" stroke-width="3"/>`;
  }
  // Shines on the planks nearer you (drawn after, so the old ones stay put).
  for (let i = -10; i <= 10; i++) {
    const y = 730 + r() * (Y1 - 760),
      t = (y - 460) / 260,
      w = 66 + 170 * t,
      x = 800 + i * w + w * 0.15;
    s += `<path d="M${n(x)} ${n(y)}h${n(w * 0.5)}" stroke="#fff" stroke-opacity=".14" stroke-width="3"/>`;
  }
  [520, 600, 690, 800, 930].forEach(
    (y) =>
      (s += `<path d="M${X0} ${y}H${X1}" ${K} stroke-opacity=".12" stroke-width="3"/>`),
  );
  return ground(s) + floorShade;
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
