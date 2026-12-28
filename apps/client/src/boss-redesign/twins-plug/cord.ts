// A twin's arms and legs: how each cord runs, in two halves with a joint
// between so it can wave, and painting it in what it is made of (cords/).
import type { Ctx } from "../kit/brush";
import type { Rgb } from "../kit/color";
import { curveOf, type Ball } from "../kit/tube";
import { vec, viewAt, type Pt } from "../kit/view";
import type { Pre } from "../twins/shape";
import type { Field } from "./field";
import { lightIn, type Lit } from "./light";
import { paintField, type Hit } from "./march";
import type { Mood } from "./palette";
import { SIZE } from "./shape";

export const CORD_BOX: [number, number, number, number] = [-22, -24, 58, 66];
export const HALVES = ["root", "tail"] as const;
export type Half = (typeof HALVES)[number];
/** An arm at each side, and two legs between them. */
export const REACHES = ["arm", "leg"] as const;
export type Reach = (typeof REACHES)[number];

/**
 * Through these points, in the sheet's units: x outward, y down from its root.
 * The last stretch is a foot's: long and nearly straight.
 */
const RUNS: Record<Pre, Record<Reach, [x: number, y: number][]>> = {
  fz: {
    arm: [
      [0, 0],
      [25, 10],
      [37, 31],
      [47, 43],
      [71, 37],
    ],
    leg: [
      [0, 0],
      [4, 27],
      [0, 51],
      [5, 67],
      [31, 66],
    ],
  },
  ck: {
    arm: [
      [0, 0],
      [22, 15],
      [27, 41],
      [33, 58],
      [58, 63],
    ],
    leg: [
      [0, 0],
      [4, 29],
      [1, 55],
      [6, 74],
      [31, 78],
    ],
  },
};
/** How thick it is at its root, less at each bend, and at its end. */
const thickAt = (i: number, last: number) => (i === last ? 6 : 10 - i * 0.7);
const JOINT = 0.4,
  STEPS = 90;
const FLAT = viewAt(0, 0, 0);
/** Its slope is felt over this many units: no facet of the curve shows. */
const FEEL = 1.3;

const curves = new Map<string, Ball[]>();
function curve(pre: Pre, reach: Reach): Ball[] {
  const key = `${pre} ${reach}`,
    run = RUNS[pre][reach];
  let c = curves.get(key);
  if (!c) {
    c = curveOf(
      run.map(([x, y], i) => ({
        at: vec(x, -y, 0),
        r: thickAt(i, run.length - 1),
      })),
      STEPS,
    );
    curves.set(key, c);
  }
  return c;
}
/** A point along it on the rig, from its root. */
const pointAt = (pre: Pre, reach: Reach, s: number): Pt & { r: number } => {
  const { at, r } = curve(pre, reach)[Math.round(s * STEPS)];
  return { x: at.x * SIZE, y: -at.y * SIZE, r: r * SIZE };
};
/** Where the tail hangs from the root. */
export const jointAt = (pre: Pre, reach: Reach): Pt =>
  pointAt(pre, reach, JOINT);
/** The middle of its bare end. */
export const tipAt = (pre: Pre, reach: Reach): Pt => pointAt(pre, reach, 1);
/**
 * Where a half melts into the other, in its own space: only its line, where
 * that would cross the cord.
 */
export function seamOf(pre: Pre, reach: Reach, half: Half, thick: number) {
  const joint = jointAt(pre, reach),
    r = thick * SIZE,
    next = pointAt(pre, reach, JOINT + 2 / STEPS),
    [dx, dy] = [next.x - joint.x, next.y - joint.y],
    long = Math.hypot(dx, dy),
    along = (d: number, from: Pt) => ({
      x: joint.x - from.x + (dx / long) * d,
      y: joint.y - from.y + (dy / long) * d,
    });
  return half === "root"
    ? { ...along(r + 1.5, { x: 0, y: 0 }), r: r * 0.8, core: 0.35 }
    : { ...along(-r, joint), r: r + 3.4, core: 0.55 };
}
/** Where a point is by a cord: how far along it, and to which side of its middle. */
export interface Beside {
  /** 0 at its root, 1 at its end. */
  s: number;
  /** Units from its root, along it. */
  run: number;
  /** Units to go to its end. */
  left: number;
  side: number;
  /** Past the end of this half, straight on: 0 beside it. */
  past: number;
}
/** What a cord is made of: how far a point is from it, and its color there. */
export interface CordLook {
  field(at: Beside, z: number, reach: Reach): number;
  skin(
    at: Beside,
    hit: Hit,
    lit: Lit,
    as: { pre: Pre; mood: Mood; reach: Reach },
  ): Rgb;
  /** How thick it is at its joint. */
  thick: number;
  /** Units each half goes on under the other. */
  laps: number;
}
const lengths = (balls: Ball[]) => {
  let sum = 0;
  return balls.map(({ at }, i) => {
    if (i)
      sum += Math.hypot(at.x - balls[i - 1].at.x, at.y - balls[i - 1].at.y);
    return sum;
  });
};
/** Finds where points are by one half of a cord. */
function besides(all: Ball[], from: number, to: number) {
  const run = lengths(all),
    whole = run[run.length - 1],
    [a, b] = [from, to].map((s) => Math.round(s * STEPS));
  return (x: number, y: number): Beside => {
    let best = Infinity,
      i = a;
    for (let k = a; k <= b; k++) {
      const { at } = all[k],
        d = (x - at.x) ** 2 + (y - at.y) ** 2;
      if (d < best) [best, i] = [d, k];
    }
    // On the nearer of the two stretches that meet there.
    const on = [i - 1, i]
      .filter((k) => k >= a && k < b)
      .map((k) => {
        const p = all[k].at,
          q = all[k + 1].at,
          [ux, uy] = [q.x - p.x, q.y - p.y],
          long = Math.hypot(ux, uy),
          [dx, dy] = [x - p.x, y - p.y],
          t = (dx * ux + dy * uy) / long,
          at = Math.max(0, Math.min(long, t)),
          off = Math.hypot(dx - (ux / long) * at, dy - (uy / long) * at),
          // Past an end of this half, and how far beside the way it goes on.
          past = (k === a && t < 0) || (k === b - 1 && t > long) ? t - at : 0,
          turn = Math.sign(dy * ux - dx * uy) || 1;
        return {
          run: run[k] + at,
          past,
          off,
          side: turn * (past ? Math.sqrt(off * off - past * past) : off),
        };
      })
      .reduce((m, n) => (n.off < m.off ? n : m));
    return { ...on, s: on.run / whole, left: whole - on.run };
  };
}
export function paintCord(
  ctx: Ctx,
  look: CordLook,
  pre: Pre,
  reach: Reach,
  half: Half,
  mood: Mood,
) {
  const all = curve(pre, reach),
    lap = look.laps / STEPS,
    [from, to] = half === "root" ? [0, JOINT + lap] : [JOINT - lap, 1],
    beside = besides(all, from, to),
    field: Field = (x, y, z) => look.field(beside(x, y), z, reach),
    lit = lightIn(FLAT, field);
  ctx.scale(SIZE, SIZE);
  if (half === "tail") {
    const { at } = all[Math.round(JOINT * STEPS)];
    ctx.translate(-at.x, at.y);
  }
  paintField(
    ctx,
    field,
    FLAT,
    (hit) =>
      look.skin(beside(hit.p.x, hit.p.y), hit, lit(hit), { pre, mood, reach }),
    { feel: FEEL },
  );
}
