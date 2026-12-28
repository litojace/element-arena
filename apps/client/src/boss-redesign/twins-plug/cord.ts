// A twin's arms and legs: how each cord runs, in two halves with a joint
// between so it can wave, and painting it in what it is made of (cords/).
import type { Ctx } from "../kit/brush";
import { curveOf, type Ball } from "../kit/tube";
import { vec, type Pt } from "../kit/view";
import type { Pre } from "../twins/shape";
import { paintAlong, type CordLook, type Reach } from "./cords/along";
import type { Mood } from "./palette";
import { SIZE } from "./shape";

export const CORD_BOX: [number, number, number, number] = [-22, -24, 58, 66];
export const HALVES = ["root", "tail"] as const;
export type Half = (typeof HALVES)[number];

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
    [from, to] = half === "root" ? [0, JOINT + lap] : [JOINT - lap, 1];
  ctx.scale(SIZE, SIZE);
  if (half === "tail") {
    const { at } = all[Math.round(JOINT * STEPS)];
    ctx.translate(-at.x, at.y);
  }
  paintAlong(ctx, look, all, { pre, mood, reach }, from, to);
}
