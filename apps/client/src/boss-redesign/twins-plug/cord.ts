// A twin's arms and legs: rubber cords with a ring every so often, a brass
// cuff and a bare copper end. Each is in two halves with a joint between, so
// it can wave.
import type { Ctx } from "../kit/brush";
import { lerp, smooth } from "../kit/color";
import { blend } from "../kit/solid";
import { curveOf, type Ball } from "../kit/tube";
import { vec, viewAt, type Pt } from "../kit/view";
import type { Pre } from "../twins/shape";
import type { Field } from "./field";
import { added, finished, lightIn, metal } from "./light";
import { paintField } from "./march";
import { BRASS, COPPER, INKS, type Mood } from "./palette";
import { SIZE } from "./shape";

export const CORD_BOX: [number, number, number, number] = [-22, -24, 58, 66];
export const HALVES = ["root", "tail"] as const;
export type Half = (typeof HALVES)[number];
/** An arm at each side, and two legs between them. */
export const REACHES = ["arm", "leg"] as const;
export type Reach = (typeof REACHES)[number];

/** Through these points, in the sheet's units: x outward, y down from its root. */
const RUNS: Record<Pre, Record<Reach, [x: number, y: number][]>> = {
  fz: {
    arm: [
      [0, 0],
      [27, 9],
      [41, 30],
      [57, 46],
      [70, 34],
    ],
    leg: [
      [0, 0],
      [6, 28],
      [-4, 53],
      [9, 73],
      [30, 65],
    ],
  },
  ck: {
    arm: [
      [0, 0],
      [23, 16],
      [27, 42],
      [35, 64],
      [54, 67],
    ],
    leg: [
      [0, 0],
      [5, 30],
      [1, 57],
      [9, 79],
      [30, 82],
    ],
  },
};
/** How thick it is at its root, less at each bend, and at its end. */
const thickAt = (i: number, last: number) => (i === last ? 6 : 10 - i * 0.7);
/** Where its copper starts, and its cuff. */
const COPPER_FROM = 0.86,
  CUFF_FROM = 0.75,
  RINGS = 13;
const JOINT = 0.4,
  STEPS = 90;
const FLAT = viewAt(0, 0, 0);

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
export function seamOf(pre: Pre, reach: Reach, half: Half) {
  const joint = jointAt(pre, reach),
    { r } = pointAt(pre, reach, JOINT),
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
/** A round limb along a run of balls, and where along it a point lies (0..1). */
function limbOf(balls: Ball[]) {
  const nearest = (x: number, y: number) => {
      let best = Infinity,
        at = 0;
      balls.forEach(({ at: p }, i) => {
        const d = (x - p.x) ** 2 + (y - p.y) ** 2;
        if (d < best) [best, at] = [d, i];
      });
      return at;
    },
    stretch = (i: number, x: number, y: number) => {
      const a = balls[i],
        b = balls[i + 1],
        bx = b.at.x - a.at.x,
        by = b.at.y - a.at.y,
        t = Math.max(
          0,
          Math.min(
            1,
            ((x - a.at.x) * bx + (y - a.at.y) * by) / (bx * bx + by * by),
          ),
        );
      return {
        t: i + t,
        off: Math.hypot(x - a.at.x - bx * t, y - a.at.y - by * t),
        r: a.r + (b.r - a.r) * t,
      };
    },
    closest = (x: number, y: number) => {
      const i = nearest(x, y),
        [a, b] = [Math.max(0, i - 1), Math.min(balls.length - 2, i)].map((j) =>
          stretch(j, x, y),
        );
      return a.off - a.r < b.off - b.r ? a : b;
    },
    field: Field = (x, y, z) => {
      const { off, r } = closest(x, y);
      return Math.hypot(off, z) - r;
    };
  return {
    field,
    way: (x: number, y: number) => closest(x, y).t / (balls.length - 1),
  };
}
export function paintCord(
  ctx: Ctx,
  pre: Pre,
  reach: Reach,
  half: Half,
  mood: Mood,
) {
  const all = curve(pre, reach),
    [from, to] = half === "root" ? [0, JOINT] : [JOINT, 1],
    balls = all.slice(Math.round(from * STEPS), Math.round(to * STEPS) + 1),
    { field, way } = limbOf(balls),
    lit = lightIn(FLAT, field),
    tone = INKS[pre].jelly[mood];
  ctx.scale(SIZE, SIZE);
  if (half === "tail") {
    const { at } = all[Math.round(JOINT * STEPS)];
    ctx.translate(-at.x, at.y);
  }
  paintField(ctx, field, FLAT, (hit) => {
    const along = lerp(from, to, way(hit.p.x, hit.p.y)),
      l = lit(hit);
    if (along > COPPER_FROM) {
      const c = metal(COPPER, hit, l);
      // In a storm its bare end glows with what runs through it.
      return mood === "storm"
        ? added(c, INKS[pre].spark, smooth(COPPER_FROM, 1, along) * 0.55)
        : c;
    }
    const ring = smooth(0.16, 0.05, Math.abs(((along * RINGS) % 1) - 0.5)),
      cuff = smooth(CUFF_FROM, CUFF_FROM + 0.015, along),
      c = finished(
        tone,
        { ...l, light: 0.12 + l.light * 0.74 - ring * 0.16 * (1 - cuff) },
        { soft: 0.4, rim: tone(0.9), back: 0.3 },
      );
    return blend(c, metal(BRASS, hit, l), cuff);
  });
}
