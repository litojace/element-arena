/**
 * Tidefin's rowboat at Inkwell Gardens' jetty (chapter 3, panels 1 and 13),
 * from a little above, by moonlight. Two pictures of one size, one laid over
 * the other: its far side with the benches, and its near side, so whoever
 * sits in it is between the two. A third, as tall: the rings on the water as
 * it stops.
 */
import {
  blob,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  tone,
  type Ctx,
} from "./brush";
import { rod } from "./gardens-build";
import { GARDEN } from "./gardens-palette";
import { paintMoonlit } from "./night";
import type { ScenePicture } from "./scene-picture";

const W = 520,
  H = 190;
/** The gunwale: an ellipse pulled to a point at the bow (the right). */
const RIM = { x: 248, y: 62, rx: 226, ry: 34 };
/**
 * Where the lake cuts the hull: a smaller ellipse, `FREE` below the rim. The
 * rest of the hull is under water and never drawn.
 */
const FREE = 44;
const WATER = { x: 240, y: RIM.y + FREE, rx: 200, ry: 25 };
const STRAKES = 3;

/** Round the gunwale, `a` from 0 at the bow; `out` px outside it. */
function rim(a: number, out = 0): [number, number] {
  const bow = Math.max(0, Math.cos(a)) ** 6;
  return [
    RIM.x + Math.cos(a) * (RIM.rx + out) + bow * 26,
    RIM.y + Math.sin(a) * (RIM.ry + out * 0.5) - bow * 24,
  ];
}
const HALF = 40;
/** The near half of the gunwale, stern to bow. */
const near = (out = 0) =>
  Array.from({ length: HALF + 1 }, (_, i) =>
    rim(Math.PI * (1 - i / HALF), out),
  );
/** The far half, stern to bow. */
const far = (out = 0) =>
  Array.from({ length: HALF + 1 }, (_, i) =>
    rim(Math.PI * (1 + i / HALF), out),
  );

/** The near half of the waterline, stern to bow. */
const waterline = (out = 0) =>
  Array.from({ length: HALF + 1 }, (_, i): [number, number] => {
    const a = Math.PI * (1 - i / HALF);
    return [
      WATER.x + Math.cos(a) * (WATER.rx + out),
      WATER.y + Math.sin(a) * (WATER.ry + out * 0.5),
    ];
  });

/** The hull's side `part` of the way down from its rim to the water. */
const side = (part: number) => {
  const foot = waterline();
  return near().map(([x, y], i): [number, number] => [
    x + (foot[i][0] - x) * part,
    y + (foot[i][1] - y) * part,
  ]);
};

function path(
  c: Ctx,
  pts: readonly (readonly [number, number])[],
  shut = true,
) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (shut) c.closePath();
}

/** Old pale paint worn to the wood along its grain: it shows on dark water. */
function planked(c: Ctx, y0: number, y1: number, light: number, seed: number) {
  grain(c, { x: 0, y: y0, w: W, h: y1 - y0 }, 1, (x, y) => {
    const board = Math.floor((y - y0) / 16);
    const worn = fbm(x / 40, y / 5, seed + board, 3);
    let col =
      worn > 0.6
        ? GARDEN.timberLit
        : mix(GARDEN.plasterShade, GARDEN.tileLit, 0.35);
    col = tone(col, light + (hash01(board, seed) - 0.5) * 0.1);
    col = tone(col, (fbm(x / 60, y / 2, seed + 5, 3) - 0.5) * 0.4);
    return [...col, 255];
  });
}

/** The gunwale's own rail, a strip of pale wood with an ink edge. */
function rail(c: Ctx, half: (out?: number) => [number, number][]) {
  path(c, [...half(5), ...half(-5).reverse()]);
  c.fillStyle = css(tone(GARDEN.barkLit, 0.22));
  c.fill();
  ink(c, 2, 0.85);
}

function farSide(c: Ctx) {
  // Its shade on the water.
  blob(c, WATER.x, WATER.y + 16, WATER.rx * 1.08, 30, GARDEN.waterDeep, 0.8);
  const hollow = [...far(), ...near().reverse()];
  path(c, hollow);
  c.save();
  c.clip();
  planked(c, 0, H, -0.42, 3);
  // The far wall catches the moon near its rail; the bottom is dark.
  const shade = c.createLinearGradient(0, RIM.y - RIM.ry, 0, RIM.y + RIM.ry);
  shade.addColorStop(0, css(GARDEN.timberDeep, 0));
  shade.addColorStop(1, css(GARDEN.timberDeep, 0.75));
  c.fillStyle = shade;
  c.fillRect(0, 0, W, H);
  // Two benches across it.
  for (const x of [128, 330]) {
    path(c, [
      [x, RIM.y - 26],
      [x + 44, RIM.y - 26],
      [x + 54, RIM.y + 26],
      [x - 6, RIM.y + 26],
    ]);
    c.fillStyle = css(tone(GARDEN.barkLit, 0.05));
    c.fill();
    ink(c, 1.8, 0.8);
  }
  c.restore();
  path(c, hollow);
  ink(c, 2.2, 0.85);
  rail(c, far);
}

/** The hull upside down in the lake, dim, torn by the ripples. */
function reflection(c: Ctx) {
  const foot = waterline();
  const seen = [
    ...foot,
    ...foot
      .map(([x, y], i): [number, number] => [
        x + (near()[i][0] - x) * 0.7,
        y + (y - near()[i][1]) * 0.62,
      ])
      .reverse(),
  ];
  path(c, seen);
  grain(c, { x: 0, y: WATER.y - 4, w: W, h: H - WATER.y + 4 }, 1, (x, y) => {
    const deep = clamp01((y - WATER.y) / (H - WATER.y));
    // Long flat gaps where a ripple turns its face to the sky.
    const torn = fbm(x / 46, y / 3.2, 27, 3);
    const a = clamp01((0.62 - torn) * 6) * (1 - deep) ** 1.2;
    return [...mix(GARDEN.plasterShade, GARDEN.water, 0.45), 165 * a];
  });
}

/** The water where it meets the hull: a bright lap, then rings going out. */
function ripples(c: Ctx) {
  c.lineCap = "round";
  for (const [out, from, to, a, wide] of [
    [1, 0, 1, 0.62, 2.2],
    [11, 0.06, 0.4, 0.5, 1.8],
    [13, 0.55, 0.93, 0.5, 1.8],
    [25, 0.16, 0.34, 0.3, 1.6],
    [27, 0.62, 0.82, 0.3, 1.6],
  ] as const) {
    const ring = waterline(out).slice(
      Math.round(from * HALF),
      Math.round(to * HALF) + 1,
    );
    path(c, ring, false);
    rod(c, wide, css(mix(GARDEN.moonGlow, GARDEN.moon, 0.5), a));
  }
}

function nearSide(c: Ctx) {
  reflection(c);
  const hull = [...near(), ...waterline().reverse()];
  path(c, hull);
  c.save();
  c.clip();
  planked(c, 0, H, 0.02, 9);
  // The strakes' laps, following the hull.
  for (let k = 1; k < STRAKES; k++) {
    path(c, side(k / STRAKES), false);
    ink(c, 1.5, 0.55);
  }
  // It turns under, away from the moon, and is wet above the waterline.
  const under = c.createLinearGradient(0, RIM.y + 10, 0, WATER.y + WATER.ry);
  under.addColorStop(0, css(GARDEN.waterDeep, 0));
  under.addColorStop(1, css(GARDEN.waterDeep, 0.65));
  c.fillStyle = under;
  c.fillRect(0, 0, W, H);
  c.restore();
  // Its edge above the water only: the lake draws the rest.
  const [stern, bow] = [waterline()[0], waterline()[HALF]];
  path(c, [stern, ...near(), bow], false);
  ink(c, 2.4, 0.88);
  ripples(c);
  rail(c, near);
}

/** How far past the boat, on each side, its wake's picture reaches. */
const WAKE = 130;
/**
 * The rings a boat sends out as it stops, wide of the hull and broken where
 * the lake is dark: a picture of its own, there and gone.
 */
function wake(c: Ctx) {
  c.save();
  c.translate(WAKE, 0);
  c.lineCap = "round";
  for (const [out, from, to, a, wide] of [
    [44, 0.02, 0.3, 0.55, 2.4],
    [48, 0.42, 0.8, 0.5, 2.4],
    [70, 0.1, 0.46, 0.42, 2.2],
    [74, 0.66, 0.97, 0.4, 2.2],
    [100, 0.04, 0.22, 0.28, 2],
    [104, 0.36, 0.7, 0.26, 2],
  ] as const) {
    const ring = waterline(out).slice(
      Math.round(from * HALF),
      Math.round(to * HALF) + 1,
    );
    path(c, ring, false);
    rod(c, wide, css(mix(GARDEN.moonGlow, GARDEN.moon, 0.5), a));
  }
  c.restore();
}

const moonlit = (daylight: (c: Ctx) => void, w = W): ScenePicture => {
  const scene = { w, h: H, daylight };
  return { w, h: H, paint: (c) => void paintMoonlit(c, scene) };
};

export const BOAT = {
  "gardens-boat-far": moonlit(farSide),
  "gardens-boat-near": moonlit(nearSide),
  "gardens-boat-wake": moonlit(wake, W + WAKE * 2),
};
