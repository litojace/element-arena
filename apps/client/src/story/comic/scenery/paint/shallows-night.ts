/**
 * The cliffhanger's night (chapter 2, panels 15 and 16; chapter 3 opens on
 * the same shore), painted by scripts/story-paint:
 *
 * - `shallows-night`: the moon, the black water, Inkwell Gardens far off
 *   with its lanterns unlit, opaque;
 * - `shallows-lantern`: one lantern's light, laid over each of `LANTERNS`;
 * - `shallows-idol-steps`: the Idol Steps at the lowest ebb, moonlit;
 * - `shallows-idol-top`: the idol's crown underfoot, its frills at the sides;
 * - `shallows-boat-night`, `shallows-afloat-night`: the captain's boat, and
 *   the water round a chin, by moonlight;
 * - `shallows-bottle`, `shallows-letter`: the note, corked, and its paper.
 */
import { LANTERN_SIZE } from "../shallows-lanterns";
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  blob,
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  pen,
  rng,
  texture,
  tone,
  type Ctx,
  type RGB,
} from "./brush";
import { AFLOAT_SIZE, afloat } from "./shallows-court";
import { BOAT_SIZE, captainsBoat } from "./shallows-evening";
import { gardenShore, lanternGlow } from "./shallows-garden";
import { idolHead } from "./shallows-idol";
import { onLayer, relight, rimLight } from "./shallows-light";
import { mossed } from "./shallows-moss";
import { SHALLOWS } from "./shallows-palette";
import {
  depthOf,
  floor,
  lightOn,
  project,
  riser,
  stair,
  stairTop,
  type Stair,
} from "./shallows-paving";
import { masonry } from "./shallows-steps";
import { hangingWeed } from "./shallows-village";
import { barnacle } from "./shallows-wood";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
// Under where the caption runs, and clear of every head.
const MOON = [W * 0.335, 214] as const;

/** What the moon leaves of a daylit colour, lit side and shade. */
const MOONLIT: [RGB, RGB] = [[150, 172, 222], SHALLOWS.nightShade];
const moonlit = (c: Ctx) => relight(c, HY - 60, H, ...MOONLIT);

function night(c: Ctx) {
  const g = c.createLinearGradient(0, 0, 0, HY);
  g.addColorStop(0, css(SHALLOWS.nightZenith));
  g.addColorStop(1, css(SHALLOWS.nightLow));
  c.fillStyle = g;
  c.fillRect(0, 0, W, HY + 2);
  // Stars, few and uneven, fewer near the moon and the horizon.
  const r = rng(550);
  for (let i = 0; i < 210; i++) {
    const x = r() * W,
      y = r() ** 1.3 * (HY - 70);
    if (Math.hypot(x - MOON[0], y - MOON[1]) < 190) continue;
    const s = 0.8 + r() ** 5 * 2.6;
    if (s > 2.5) bloom(c, x, y, s * 4, s * 4, SHALLOWS.moon, 0.2);
    c.beginPath();
    c.arc(x, y, s, 0, Math.PI * 2);
    c.fillStyle = css(SHALLOWS.moon, 0.4 + r() * 0.5);
    c.fill();
  }
  // Thin cloud drawn across, silver by the moon.
  texture(c, 0, 0, W, HY, 2, (x, y) => {
    const n = fbm(x / 460 + y / 200, y / 30, 551, 4);
    const by = Math.exp(
      -((Math.hypot(x - MOON[0], (y - MOON[1]) * 1.6) / 620) ** 2),
    );
    return [
      ...mix(SHALLOWS.nightShade, SHALLOWS.moon, by * 0.6),
      clamp01((n - 0.55) * 4) * (40 + by * 90),
    ] as [number, number, number, number];
  });
  for (const [size, a] of [
    [720, 0.12],
    [380, 0.12],
    [170, 0.2],
  ] as const)
    bloom(c, MOON[0], MOON[1], size, size, SHALLOWS.moon, a);
  c.beginPath();
  c.arc(MOON[0], MOON[1], 44, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.moon);
  c.fill();
  for (const [dx, dy, s] of [
    [-12, -8, 11],
    [14, 10, 8],
    [6, -20, 5],
  ])
    blob(c, MOON[0] + dx, MOON[1] + dy, s, s, SHALLOWS.nightShade, 0.28);
  // The water: black, a slow swell, the moon's road on it.
  texture(c, 0, HY, W, H - HY, 1.3, (x, y) => {
    const d = (y - HY) / (H - HY);
    const swell = fbm(x / (30 + d * 170), y / (2 + d * 13), 552, 3) - 0.5;
    let col = mix(SHALLOWS.nightLow, SHALLOWS.nightSea, clamp01(d * 5 + 0.25));
    col = mix(col, SHALLOWS.nightShade, clamp01(swell * 1.5) * 0.6);
    const half = 34 + d * 330;
    const off = Math.abs(x - MOON[0] - d * 60) / half;
    const glint = fbm(x / (8 + d * 44), y / (1.5 + d * 6), 553, 3);
    const road =
      clamp01(1.1 - off) * clamp01((glint - 0.5 + (1 - off) * 0.06) * 8);
    return [...mix(col, SHALLOWS.moon, road * 0.85), 255] as [
      number,
      number,
      number,
      number,
    ];
  });
  gardenShore(c);
}

/** The landing at the foot of the idol, off its left the open water. */
const LANDING = {
  x0: -182,
  x1: 1200,
  near: depthOf(H - 88),
  far: 1150,
  h: 0,
  seed: 560,
  light: 0.24,
  wet: 1,
  sky: mix(SHALLOWS.nightShade, SHALLOWS.moon, 0.7),
};
/** The idol's base, seen from its left corner. */
const PLINTH: Stair = {
  x: 176,
  z: depthOf(HY + 196),
  half: 144,
  n: 5,
  rise: 12.2,
  run: 17,
  seed: 566,
  wet: 1,
  sky: LANDING.sky,
  light: { tread: 0.36, riser: -0.16, side: 0.42 },
  edge: [SHALLOWS.moon, 0.8],
};

function idolSteps(c: Ctx) {
  onLayer(c, (s) => {
    floor(s, LANDING);
    stair(s, PLINTH);
    const [h, z] = stairTop(PLINTH);
    idolHead(s, ...project(PLINTH.x, h, z), 188, 0);
    riser(s, {
      ...LANDING,
      z: LANDING.near,
      h0: -19,
      h1: 0,
      seed: 590,
      light: -0.3,
      wet: 1,
    });
    // What the sea leaves on a stone it hardly ever leaves.
    const [left, edge] = project(LANDING.x0, 0, LANDING.near);
    const r = rng(562);
    for (let i = 0; i < 12; i++)
      hangingWeed(
        s,
        left + 30 + (i + r()) * 178,
        edge + 2,
        26 + r() * 34,
        i + 520,
      );
    for (let i = 0; i < 70; i++)
      barnacle(s, left + r() * (W - left), edge + 14 + r() * 66, 2.4 + r() * 3);
    moonlit(s);
    rimLight(s, { dx: 3.5, dy: 2, col: SHALLOWS.moon, a: 0.7 });
  });
  // The moon lying on the wet stone, under it and toward us.
  lightOn(c, LANDING, { x: MOON[0], slant: 60, col: SHALLOWS.moon, a: 0.8 });
}

/** One of the idol's stone frills rising past the frame's side. */
function frill(
  c: Ctx,
  x: number,
  y: number,
  len: number,
  a: number,
  seed: number,
) {
  const at = (t: number, off: number) =>
    [
      x + Math.cos(a) * len * t - Math.sin(a) * off,
      y + Math.sin(a) * len * t + Math.cos(a) * off,
    ] as const;
  const pts: (readonly [number, number])[] = [];
  const teeth = 6;
  for (const edge of [-1, 1])
    for (let k = 0; k <= teeth; k++) {
      const t = edge < 0 ? k / teeth : 1 - k / teeth;
      const half = len * 0.17 * Math.sin(Math.PI * (0.16 + t * 0.78)) ** 0.7;
      pts.push(at(t, edge * half));
      if (k < teeth)
        pts.push(at(t + (edge < 0 ? 0.11 : -0.05), edge * half * 0.68));
    }
  masonry(c, pts, { seed, block: 400, light: 0.06 });
  c.beginPath();
  c.moveTo(...at(0.06, 0));
  c.lineTo(...at(0.88, 0));
  ink(c, 3, 0.6);
}

function idolTop(c: Ctx) {
  onLayer(c, (s) => {
    for (const [k, up, len, a, seed] of [
      [0.185, 60, 330, -2.2, 570],
      [0.235, 40, 280, -1.78, 571],
      [0.815, 60, 330, -0.94, 572],
      [0.765, 40, 280, -1.36, 573],
    ] as const)
      frill(s, W * k, HY + 230 + up, len, a, seed);
    // The crown of the head: one great worn curve under the feet.
    const crown = () => {
      s.beginPath();
      s.moveTo(-10, H + 10);
      s.lineTo(W * 0.06, H + 10);
      s.bezierCurveTo(W * 0.14, HY + 196, W * 0.3, HY + 172, W * 0.5, HY + 172);
      s.bezierCurveTo(W * 0.7, HY + 172, W * 0.86, HY + 196, W * 0.94, H + 10);
      s.closePath();
    };
    crown();
    s.fillStyle = css(SHALLOWS.ruin);
    s.fill();
    crown();
    grain(s, { x: 0, y: HY + 160, w: W, h: H - HY - 150 }, 1.1, (x, y) => {
      const d = (y - HY - 172) / 230;
      let col = tone(
        SHALLOWS.ruin,
        0.24 - d * 0.4 + (fbm(x / 60, y / 22, 574, 4) - 0.5) * 0.5,
      );
      col = mossed(col, x / 90, y / 24, 575, 0.5);
      // Chisel marks, worn nearly away, following the curve.
      if (Math.abs(fbm(x / 210, y / 9, 576, 3) - 0.5) < 0.006)
        col = tone(col, -0.24);
      return [...col, 255] as [number, number, number, number];
    });
    crown();
    ink(s, 3, 0.8);

    moonlit(s);
  });
}

const BOTTLE_SIZE = { w: 150, h: 330 } as const;
/** A brown bottle, corked and barnacled, a roll of paper pale inside it. */
function bottle(c: Ctx) {
  const x = BOTTLE_SIZE.w / 2;
  const glass = () => {
    c.beginPath();
    c.moveTo(x - 17, 46);
    c.lineTo(x - 17, 104);
    c.bezierCurveTo(x - 20, 136, x - 56, 138, x - 56, 184);
    c.lineTo(x - 56, 300);
    c.quadraticCurveTo(x - 56, 320, x - 36, 320);
    c.lineTo(x + 36, 320);
    c.quadraticCurveTo(x + 56, 320, x + 56, 300);
    c.lineTo(x + 56, 184);
    c.bezierCurveTo(x + 56, 138, x + 20, 136, x + 17, 104);
    c.lineTo(x + 17, 46);
    c.closePath();
  };
  c.beginPath();
  c.moveTo(x - 12, 18);
  c.lineTo(x + 12, 18);
  c.lineTo(x + 15, 52);
  c.lineTo(x - 15, 52);
  c.closePath();
  c.fillStyle = css(SHALLOWS.rope);
  c.fill();
  ink(c, 2.4, 0.8);
  glass();
  c.fillStyle = css(SHALLOWS.glass);
  c.fill();
  c.save();
  glass();
  c.clip();
  // The paper, rolled, seen through brown glass.
  c.beginPath();
  c.roundRect(x - 24, 150, 46, 150, 10);
  c.fillStyle = css(mix(SHALLOWS.paper, SHALLOWS.glass, 0.38));
  c.fill();
  ink(c, 2, 0.5);
  c.beginPath();
  c.moveTo(x - 6, 152);
  c.lineTo(x - 6, 298);
  ink(c, 1.8, 0.35);
  texture(c, 0, 40, BOTTLE_SIZE.w, 285, 1, (tx, ty) => {
    const u = (tx - x) / 56;
    const side = clamp01(Math.abs(u) * 1.6 - 0.75);
    const grime = fbm(tx / 14, ty / 18, 581, 3);
    return [
      ...tone(SHALLOWS.glass, -0.5),
      255 * clamp01(side * 0.7 + clamp01(grime - 0.55) * 1.4),
    ] as [number, number, number, number];
  });
  c.restore();
  glass();
  ink(c, 3, 0.9);
  // The lip's ring, and the light down its left side.
  c.beginPath();
  c.roundRect(x - 22, 44, 44, 16, 6);
  c.fillStyle = css(tone(SHALLOWS.glass, 0.12));
  c.fill();
  ink(c, 2.4, 0.85);
  c.beginPath();
  c.moveTo(x - 40, 186);
  c.lineTo(x - 40, 282);
  c.lineWidth = pen(9);
  c.lineCap = "round";
  c.strokeStyle = css(SHALLOWS.moon, 0.75);
  c.stroke();
  for (const [bx, by, s] of [
    [34, 300, 8],
    [45, 286, 6],
    [22, 308, 6],
    [40, 268, 4.5],
    [-44, 310, 6],
    [30, 284, 4],
  ])
    barnacle(c, x + bx, by, s);
}

const LETTER_SIZE = { w: 1000, h: 640 } as const;
/** The paper unrolled, blank: its words are lettered over it. */
function letter(c: Ctx) {
  const { w, h } = LETTER_SIZE;
  const edge = (t: number, seed: number) =>
    (fbm(t * 16, 0.5, seed, 3) - 0.5) * 18;
  const sheet = () => {
    c.beginPath();
    const n = 40;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const p = [44 + t * (w - 88), 44 + edge(t, 582)] as const;
      if (i) c.lineTo(...p);
      else c.moveTo(...p);
    }
    for (let i = 0; i <= n; i++)
      c.lineTo(w - 44 + edge(i / n, 583), 44 + (i / n) * (h - 92));
    for (let i = n; i >= 0; i--)
      c.lineTo(44 + (i / n) * (w - 88), h - 48 + edge(i / n, 584) * 1.5);
    for (let i = n; i >= 0; i--)
      c.lineTo(44 + edge(i / n, 585), 44 + (i / n) * (h - 92));
    c.closePath();
  };
  castShade(
    c,
    (g) => {
      g.beginPath();
      g.rect(58, 62, w - 104, h - 98);
      g.fill();
    },
    12,
  );
  sheet();
  c.fillStyle = css(SHALLOWS.paper);
  c.fill();
  sheet();
  grain(c, { x: 0, y: 0, w, h }, 1, (x, y) => {
    const curl = Math.sin((y / h) * Math.PI * 3 + 0.6) * 0.07;
    let col = tone(
      SHALLOWS.paper,
      0.1 + curl + (fbm(x / 5, y / 40, 586, 3) - 0.5) * 0.12,
    );
    // Where the sea got in: the lower right, tide lines drying round it.
    const sea = clamp01(
      (x / w) * 0.75 +
        (y / h) * 0.95 -
        1.02 +
        (fbm(x / 150, y / 90, 587, 3) - 0.5) * 0.6,
    );
    col = mix(col, SHALLOWS.sandWet, clamp01(sea * 1.4) * 0.38);
    const line = Math.abs(sea - 0.14);
    if (line < 0.012)
      col = mix(col, SHALLOWS.sandDeep, 0.4 * (1 - line / 0.012));
    return [...col, 255] as [number, number, number, number];
  });
  sheet();
  ink(c, 3, 0.8);
}

/** The water round someone up to the chin, by night. */
function afloatByNight(c: Ctx) {
  afloat(c);
  relight(c, 0, AFLOAT_SIZE.h, ...MOONLIT);
}

export const SHALLOWS_NIGHT_SET = {
  id: "shallows-night",
  pictures: {
    "shallows-night": {
      w: W,
      h: H,
      opaque: true,
      scale: DEN_SCALE,
      paint: night,
    },
    "shallows-lantern": { ...LANTERN_SIZE, paint: lanternGlow },
    "shallows-idol-steps": { w: W, h: H, scale: DEN_SCALE, paint: idolSteps },
    "shallows-idol-top": { w: W, h: H, scale: DEN_SCALE, paint: idolTop },
    "shallows-boat-night": {
      ...BOAT_SIZE,
      scale: DEN_SCALE,
      paint: (c) => captainsBoat(c, ...MOONLIT),
    },
    "shallows-afloat-night": {
      ...AFLOAT_SIZE,
      scale: DEN_SCALE,
      paint: afloatByNight,
    },
    "shallows-bottle": { ...BOTTLE_SIZE, scale: DEN_SCALE, paint: bottle },
    "shallows-letter": { ...LETTER_SIZE, scale: DEN_SCALE, paint: letter },
  },
} satisfies ScenerySet;
