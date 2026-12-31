// Snoozaku's nightcap: a tall knit cone that folds over at its tip, sewn
// with gold stars, on a thick twist of wool round the head.
import type { Ctx } from "../kit/brush";
import { clamp, lerp, rgb, seeded, smooth, tone } from "../kit/color";
import { line } from "../kit/brush";
import { cell, noise } from "../kit/noise";
import { blend, lit, tones } from "../kit/solid";
import { paintStar } from "../kit/star";
import {
  curveOf,
  onTube,
  paintTubes,
  type Ball,
  type TubeSkin,
} from "../kit/tube";
import { add, unit, vec, type Pt, type Vec, type View } from "../kit/view";
import type { Box } from "./body";
import type { Materials } from "./palette";
import { HEAD_VIEWS } from "./shape";

export const CAP_BOX: Box = [-122, -138, 122, 26];
/** It sits back on the head: its own up, forward and middle. */
const UP = unit(vec(0, 1, -0.42)),
  AHEAD = unit(vec(0, 0.42, 1)),
  MIDDLE = add(vec(0, 2, -2), UP, 37);
const RING = 45,
  WOOL = 10.5;
/** Which way it falls in each view: across the picture, and towards us. */
const FALLS: [across: number, near: number][] = [
  [-1, -0.25],
  [-1, -0.2],
  [-1, 0.05],
  [-1, 0.25],
  [1, 0.25],
];
/** Up the cone: along its own up, aside the way it falls, and its half-width. */
const CONE: [up: number, aside: number, r: number][] = [
  [-4, 0, 41],
  [20, 1, 36],
  [44, 11, 27],
  [59, 33, 18],
  [55, 56, 13],
  [36, 71, 9.5],
  [20, 75, 7.5],
];
const caps = HEAD_VIEWS.map((V, view) => {
  const [x, z] = FALLS[view],
    [c, s] = [Math.cos(V.yaw), Math.sin(V.yaw)],
    aside = vec(x * c - z * s, 0, x * s + z * c),
    cone = curveOf(
      CONE.map(([up, a, r]) => ({
        at: add(add(MIDDLE, UP, up), aside, a),
        r,
      })),
      180,
    );
  return { V, cone, tip: V.at(cone[cone.length - 1].at) };
});
/** What the cap turns about, and where its pompom hangs, on the head. */
export const capPivot = (view: number): Pt => caps[view].V.at(MIDDLE);
export const capTip = (view: number): Pt => caps[view].tip;
/** The balls its cone is made of, as a view shows them. */
export const capBalls = (view: number) =>
  caps[view].cone.map(({ at, r }) => ({ at: caps[view].V.at(at), r }));

const TWISTS = 7;
const ring: Ball[] = curveOf(
  Array.from({ length: 28 }, (_, i): Ball => {
    const a = (i / 28) * Math.PI * 2;
    return {
      at: add(
        add(MIDDLE, vec(1, 0, 0), Math.sin(a) * RING),
        AHEAD,
        Math.cos(a) * RING,
      ),
      r: WOOL,
    };
  }),
  300,
  true,
).map((b, i) => ({
  ...b,
  // Each turn of the twist swells a little.
  r: b.r * (1 + 0.06 * Math.sin((i / 300) * TWISTS * 3 * Math.PI * 2)),
}));

/** Where the strands of the twist meet, 0, to the middle of one, 1. */
const strand = (s: number, around: number) =>
  Math.abs(Math.sin(1.5 * around + s * TWISTS * 1.5 * Math.PI * 2));
function wool(m: Materials) {
  const tone = tones(m.wool),
    sun = rgb(m.sun);
  return ({ s, around, seen, light }: TubeSkin) => {
    const round = strand(s, around),
      fibre =
        noise(
          vec((around + s * TWISTS * 6.28) * 7, s * 190, around * 1.5),
          31,
        ) - 0.5,
      level = clamp(
        0.1 +
          0.82 * smooth(0.12, 0.95, light) -
          0.42 * (1 - smooth(0, 0.55, round)) +
          fibre * 0.24,
      );
    const edge = Math.pow(1 - clamp(seen.z), 2);
    return blend(tone(level), sun, edge * clamp(-seen.x + seen.y * 0.4) * 0.5);
  };
}
function knit(m: Materials) {
  const tone = tones(m.knit),
    [sun, gold] = [m.sun, m.gold[2]].map(rgb);
  return ({ s, around, p, seen, light, r }: TubeSkin) => {
    // It bunches up where it bends over.
    const bunched = smooth(0.42, 0.62, s),
      fold = Math.sin(s * 74 + Math.sin(around * 2 + s * 9) * 0.9),
      drape = noise(vec(around * 1.3, s * 5, 4), 41) - 0.5,
      row = (s * 150) % 1,
      stitch =
        Math.abs((((around * r) / 2.6 + (row - 0.5) * 0.9) % 1) - 0.5) * 2,
      weave =
        (smooth(0.1, 0.6, row) * smooth(1, 0.7, row) * smooth(0, 0.5, stitch) -
          0.5) *
        0.11,
      level = clamp(
        0.05 +
          0.76 * smooth(0.1, 0.98, light) +
          fold * 0.13 * bunched +
          drape * 0.5 * (1 - bunched * 0.6) +
          weave,
      );
    let color = tone(level);
    // Threads of gold run through it.
    const thread = cell(vec(p.x / 17, p.y / 13, p.z / 17), 51);
    if (noise(vec(p.x / 14, p.y / 14, p.z / 14), 52) > 0.52)
      color = blend(color, gold, smooth(0.05, 0.01, thread.gap) * 0.42);
    const edge = Math.pow(1 - clamp(seen.z), 1.7);
    color = blend(
      color,
      sun,
      edge * clamp(0.75 * -seen.x + 0.5 * seen.y + 0.1) * 0.75,
    );
    return lit(color, sun, Math.pow(clamp(light), 8) * 0.14);
  };
}
/** Is the head in front of a point? As the ball the cap sits on. */
function behindHead(V: View) {
  const c = V.at(vec(0, 4, 0)),
    R = 55;
  return (x: number, y: number, z: number) => {
    const d2 = (x - c.x) ** 2 + (y - c.y) ** 2;
    return d2 < R * R && c.z + Math.sqrt(R * R - d2) > z + 1;
  };
}

/** Gold stars sewn on: how far up, how far round (from the front), and how big. */
const STARS: [s: number, turn: number, size: number][] = [
  [0.14, -0.62, 1],
  [0.13, 0.55, 1.05],
  [0.3, -0.05, 1.05],
  [0.33, 1.15, 0.9],
  [0.46, 0.45, 0.95],
  [0.47, -0.85, 0.85],
  [0.15, 1.75, 1],
  [0.16, 2.9, 1.05],
  [0.32, 2.35, 0.95],
  [0.14, -1.8, 1],
  [0.3, -2.4, 0.95],
  [0.34, -1.5, 0.9],
];
export function paintCap(ctx: Ctx, view: number, m: Materials) {
  const { V, cone } = caps[view];
  const shows = paintTubes(
    ctx,
    [
      { balls: cone, material: knit(m) },
      { balls: ring, material: wool(m) },
    ],
    V,
    behindHead(V),
  );
  for (const [s, turn, size] of STARS) sewStar(ctx, V, cone, s, turn, size, m);
  fuzz(ctx, V, shows, m);
}
/** A star lying on the cloth, turned as the cloth is there. */
function sewStar(
  ctx: Ctx,
  V: View,
  cone: Ball[],
  s: number,
  turn: number,
  size: number,
  m: Materials,
) {
  const { p, n, along, across } = onTube(cone, s, turn + Math.PI),
    facing = V.turn(n).z;
  // One nearly on edge is only a sliver.
  if (facing < 0.42) return;
  const at = V.at(p),
    [right, up] = [V.turn(across), V.turn(along)];
  ctx.save();
  ctx.transform(right.x, -right.y, -up.x, up.y, at.x, at.y);
  ctx.save();
  ctx.translate(0.5, 1.3);
  ctx.globalAlpha = 0.5;
  paintStar(ctx, [m.dark, m.dark], 7.2 * size);
  ctx.restore();
  paintStar(ctx, m.gold, 7 * size);
  ctx.restore();
}
/** Loose fibres standing off the wool. */
function fuzz(ctx: Ctx, V: View, shows: (at: Vec) => boolean, m: Materials) {
  const rand = seeded(61);
  for (let i = 0; i < 620; i++) {
    const s = rand(),
      around = rand() * Math.PI * 2,
      { p, n, along } = onTube(ring, s, around),
      [k, l] = [rand(), 2.4 + rand() * 3.4],
      seen = V.turn(n),
      at = V.at(p);
    if (seen.z < -0.12 || !shows(vec(at.x, at.y, at.z))) continue;
    const way: Vec = V.turn(
      add(unit(add(along, n, 0.5)), vec(0, -1, 0), k * 0.5),
    );
    const hair = new Path2D();
    hair.moveTo(at.x, at.y);
    hair.quadraticCurveTo(
      at.x + way.x * l * 0.5 + (k - 0.5) * 2,
      at.y - way.y * l * 0.5,
      at.x + way.x * l,
      at.y - way.y * l,
    );
    line(ctx, hair, tone(m.wool, lerp(0.45, 1, V.light(n)), 0.75), 0.6);
  }
}

// ── the pompom, hanging from the tip at (0, 0) ──
export const POM = { x: 0, y: 16, r: 15.5 };
export const POM_BOX: Box = [-28, -10, 28, 42];
export function paintPom(ctx: Ctx, m: Materials) {
  const rand = seeded(71),
    tufts = Array.from({ length: 900 }, (_, i) => {
      const r = Math.sqrt(1 - i / 900) * POM.r,
        a = rand() * Math.PI * 2;
      return { r, a, k: rand() };
    });
  for (const { r, a, k } of tufts) {
    const [ux, uy] = [Math.cos(a), Math.sin(a)],
      [x, y] = [POM.x + ux * r, POM.y + uy * r],
      l = 3.5 + k * 3,
      up = 0.5 - 0.4 * uy * (r / POM.r) - 0.24 * ux * (r / POM.r),
      hair = new Path2D();
    hair.moveTo(x - ux * l * 0.6, y - uy * l * 0.6);
    hair.quadraticCurveTo(
      x - uy * l * 0.25,
      y + ux * l * 0.25,
      x + ux * l * 0.5,
      y + uy * l * 0.5,
    );
    line(ctx, hair, tone(m.wool, clamp(up + (k - 0.5) * 0.4), 0.95), 1.1);
  }
  ctx.save();
  ctx.translate(POM.x - 0.5, POM.y + 0.5);
  ctx.rotate(-0.12);
  ctx.save();
  ctx.translate(0.6, 1.5);
  ctx.globalAlpha = 0.45;
  paintStar(ctx, [m.wool[0], m.wool[0]], 8);
  ctx.restore();
  paintStar(ctx, m.gold, 7.8);
  ctx.restore();
}
