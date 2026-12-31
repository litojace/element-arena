/**
 * A way dug through the earth (the Roots' tunnel): an uneven mouth with a
 * lip the light catches, packed earth going back into the dark, and roots
 * cut through by the digging. One in the wall, or one you walk through, its
 * floor the room's own.
 */
import { ROOTS } from "./roots-palette";
import { lit, reaches, toLight } from "./roots-light";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  rng,
  trace,
  type Ctx,
  type RGB,
} from "./brush";

export interface Dug {
  /** Its mouth's middle and half its width and height. */
  x: number;
  y: number;
  rx: number;
  ry: number;
  /** Where it goes back to, from its middle, in shares of `rx` and `ry`. */
  back: readonly [number, number];
  /** Where its floor is, if it is walked through. */
  foot?: number;
  seed: number;
}

type Point = readonly [number, number];
const BLACK: RGB = [20, 15, 19];

/** How far its mouth is from where it goes back to, looking along `a`. */
function rimAt({ x, y, rx, ry, back, foot, seed }: Dug, a: number) {
  const vx = back[0],
    vy = back[1];
  const dx = Math.cos(a) / rx,
    dy = Math.sin(a) / ry;
  const A = dx * dx + dy * dy,
    B = vx * dx + vy * dy,
    C = vx * vx + vy * vy - 1;
  const round = (-B + Math.sqrt(B * B - A * C)) / A;
  // Spadefuls, and the crumbling between them.
  const rough =
    1 +
    (fbm(Math.cos(a) * 1.7 + 9, Math.sin(a) * 1.7 + 9, seed, 2) - 0.5) * 0.34 +
    (fbm(Math.cos(a) * 9 + 9, Math.sin(a) * 9 + 9, seed + 1, 2) - 0.5) * 0.1;
  const out = round * rough;
  if (foot === undefined || Math.sin(a) <= 0) return { out, floor: false };
  const down = (foot - (y + vy * ry)) / Math.sin(a);
  return down < out ? { out: down, floor: true } : { out, floor: false };
}
const middleOf = ({ x, y, rx, ry, back }: Dug): Point => [
  x + back[0] * rx,
  y + back[1] * ry,
];

/** Its mouth, and the lip round it (`lip`: how thick, here more, there less). */
function mouth(d: Dug, lip = 0): Point[] {
  const [mx, my] = middleOf(d);
  return Array.from({ length: 140 }, (_, i) => {
    const a = (i / 140) * Math.PI * 2,
      { out, floor } = rimAt(d, a);
    const thick =
      lip *
      clamp01(
        (fbm(Math.cos(a) * 2.6 + 9, Math.sin(a) * 2.6 + 9, d.seed + 2, 3) -
          0.28) *
          2.2,
      );
    const r = out * (floor ? 1 : 1 + thick);
    return [mx + Math.cos(a) * r, my + Math.sin(a) * r] as const;
  });
}

export function dug(c: Ctx, d: Dug) {
  const { x, y, rx, ry, seed } = d;
  const [mx, my] = middleOf(d);
  const reach = 1.5 * Math.max(rx, ry);
  const box = { x: x - reach, y: y - reach, w: reach * 2, h: reach * 2 };
  // The lip: earth pushed out round it, bright where it turns to the light.
  trace(c, mouth(d, 0.24));
  grain(c, box, 1.5, (px, py) => {
    const to = toLight(px, py);
    const long = Math.hypot(px - mx, py - my) || 1;
    const faces = ((px - mx) * to.x + (py - my) * to.y) / long;
    const lump = fbm(px / 15, py / 13, seed + 3, 3) - 0.5;
    return [
      ...lit(
        ROOTS.earth,
        ROOTS.earthLit,
        ROOTS.earthDeep,
        Math.max(-1, Math.min(1, faces * 0.75 + lump * 1.3 + 0.12)),
        px,
        py,
      ),
      255,
    ];
  });
  trace(c, mouth(d, 0.24));
  ink(c, 1.4, 0.22);
  // Inside: its walls go back, darker the deeper.
  trace(c, mouth(d));
  grain(c, box, 1.5, (px, py) => {
    const a = Math.atan2(py - my, px - mx);
    const { out, floor } = rimAt(d, a);
    const t = clamp01(Math.hypot(px - mx, py - my) / out);
    const deep = 1 / Math.max(0.04, t) - 1;
    const to = toLight(px, py);
    // A wall faces the middle: the one across from the light is lit.
    const faces = floor ? 0.35 : -(Math.cos(a) * to.x + Math.sin(a) * to.y);
    const spade = fbm(
      Math.cos(a) * 5 + 9,
      deep * 3.2 + Math.sin(a) * 5,
      seed + 5,
      3,
    );
    const clod = fbm(px / 13, py / 11, seed + 6, 3) - 0.5;
    const k = faces * 0.7 + (spade - 0.5) * 1.5 + clod * 0.7;
    const wall = lit(
      ROOTS.earth,
      ROOTS.earthLit,
      ROOTS.earthDeep,
      Math.max(-1, Math.min(1, k)),
      px,
      py,
    );
    const light = Math.exp(-deep * (floor ? 0.75 : 1.9)) * 0.92;
    return [...mix(BLACK, wall, light), 255];
  });
  trace(c, mouth(d));
  ink(c, 2.2, 0.7);
  if (d.foot !== undefined) seated(c, d);
  cutRoots(c, d);
}

/** Its floor runs into the room's: no line across the way. */
function seated(c: Ctx, { x, rx, foot }: Dug) {
  const col = lit(ROOTS.earth, ROOTS.earthLit, ROOTS.earthDeep, 0.1, x, foot!);
  for (let i = -3; i <= 3; i++)
    bloom(c, x + (i * rx) / 3.6, foot! + 2, rx * 0.3, 15, col, 0.75);
}

/** Roots the digging cut through: stubs in the wall, pale where they broke. */
function cutRoots(c: Ctx, d: Dug) {
  const [mx, my] = middleOf(d);
  const r = rng(d.seed + 40);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (1.02 + ((i + r()) / 5) * 0.96);
    const { out } = rimAt(d, a);
    const from = 1.05,
      to = 0.9 - r() * 0.24;
    const thick = 3 + r() ** 1.6 * 9;
    const at = (k: number, sag: number): Point => [
      mx + Math.cos(a) * out * k,
      my + Math.sin(a) * out * k + sag,
    ];
    const [x0, y0] = at(from, 0),
      [x1, y1] = at(to, 10 + r() * 26);
    const long = Math.hypot(x1 - x0, y1 - y0) || 1;
    const nx = (-(y1 - y0) / long) * thick,
      ny = ((x1 - x0) / long) * thick;
    trace(c, [
      [x0 + nx, y0 + ny],
      [(x0 + x1) / 2 + nx * 0.86, (y0 + y1) / 2 + ny * 0.86 - 6],
      [x1 + nx * 0.6, y1 + ny * 0.6],
      [x1 - nx * 0.6, y1 - ny * 0.6],
      [(x0 + x1) / 2 - nx * 0.86, (y0 + y1) / 2 - ny * 0.86 - 6],
      [x0 - nx, y0 - ny],
    ]);
    const light = reaches(x1, y1);
    c.fillStyle = css(mix(ROOTS.barkDeep, ROOTS.bark, 0.25 + light * 0.5));
    c.fill();
    ink(c, 1.5, 0.65);
    // The break.
    c.beginPath();
    c.ellipse(
      x1,
      y1,
      thick * 0.32,
      thick * 0.62,
      Math.atan2(y1 - y0, x1 - x0),
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(mix(ROOTS.bark, ROOTS.barkLit, 0.2 + light * 0.6));
    c.fill();
    ink(c, 1.2, 0.6);
  }
}
