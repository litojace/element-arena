// A twin's tentacles, drawn flat to us and hung from under its bell. Fizz's
// are plump and roll up at the end; Crackle's hang long and hook. Each is in
// two halves with a joint between, so it can wave.
import type { Ctx } from "../kit/brush";
import { lerp, smooth } from "../kit/color";
import { curveOf, paintTubes, type Ball } from "../kit/tube";
import { vec, type Pt } from "../kit/view";
import { lit } from "../kit/solid";
import { noise } from "../kit/noise";
import { glass } from "./glass";
import { COLORS, type Mood } from "./palette";
import { FRONT, type Pre } from "./shape";

export const TENT_BOX: [number, number, number, number] = [-34, -40, 58, 82];
export type Half = "root" | "tail" | "whole";
/** The inner pair hangs behind the others: too little shows to bend it. */
export const halvesOf = (reach: Reach): Half[] =>
  reach === "short" ? ["whole"] : ["root", "tail"];
/** Which of its tentacles: the outer pair, the middle one, the inner. */
export const REACHES = ["long", "mid", "short"] as const;
export type Reach = (typeof REACHES)[number];

/** Through these points: x outwards, y down from its root, and how thick. */
type Run = [x: number, y: number, r: number][];
const RUNS: Record<Pre, Record<Reach, Run>> = {
  fz: {
    long: [
      [0, 0, 5],
      [-2, 12, 5.8],
      [2, 26, 6.6],
      [13, 37, 7],
      [27, 37, 6.4],
      [33, 27, 5.4],
      [26, 20, 4.4],
      [20, 25, 3.4],
      [24, 29, 2.4],
    ],
    mid: [
      [0, 0, 5],
      [-3, 13, 5.6],
      [-1, 28, 6.4],
      [7, 41, 6.6],
      [19, 43, 5.8],
      [24, 34, 4.8],
      [17, 29, 3.8],
      [13, 34, 2.8],
      [16, 36, 2],
    ],
    short: [
      [0, 0, 4.6],
      [2, 12, 5.2],
      [-1, 24, 5.6],
      [1, 36, 5.6],
      [10, 42, 5],
      [17, 35, 4.2],
      [12, 29, 3.2],
      [8, 33, 2.2],
    ],
  },
  ck: {
    long: [
      [0, 0, 4.6],
      [3, 14, 5.4],
      [1, 30, 5.6],
      [5, 45, 5.4],
      [16, 53, 4.8],
      [26, 48, 4],
      [25, 40, 3],
      [19, 40, 2],
    ],
    mid: [
      [0, 0, 4.6],
      [-3, 15, 5.2],
      [1, 32, 5.4],
      [-1, 47, 5],
      [6, 58, 4.3],
      [15, 56, 3.5],
      [15, 49, 2.6],
      [10, 49, 1.8],
    ],
    short: [
      [0, 0, 4.2],
      [2, 13, 4.7],
      [-2, 28, 4.8],
      [0, 42, 4.4],
      [7, 49, 3.7],
      [13, 45, 2.9],
      [10, 40, 2],
    ],
  },
};
/**
 * How far along it its joint is. Both halves end there in the same ball, so
 * however far the tail swings the root never shows past it.
 */
const JOINT = 0.4,
  STEPS = 90;

const curves = new Map<string, Ball[]>();
function curve(pre: Pre, reach: Reach): Ball[] {
  const key = `${pre} ${reach}`;
  let c = curves.get(key);
  if (!c) {
    c = curveOf(
      RUNS[pre][reach].map(([x, y, r]) => ({ at: vec(x, -y, 0), r })),
      STEPS,
    );
    curves.set(key, c);
  }
  return c;
}
const pointAt = (pre: Pre, reach: Reach, s: number): Pt & { r: number } => {
  const { at, r } = curve(pre, reach)[Math.round(s * STEPS)];
  return { x: at.x, y: -at.y, r };
};
/** Where the tail hangs from the root. */
export const jointAt = (pre: Pre, reach: Reach): Pt =>
  pointAt(pre, reach, JOINT);
/** The middle of the curl it ends in. */
export const curlAt = (pre: Pre, reach: Reach): Pt => pointAt(pre, reach, 1);
/**
 * Where a half melts into the other, in its own space: the line round the
 * ball they share, only where it would cross the tentacle.
 */
export function seamOf(pre: Pre, reach: Reach, half: Half) {
  if (half === "whole") return;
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
    : { ...along(-r, joint), r: r + 5, core: 0.55 };
}
export function paintTentacle(
  ctx: Ctx,
  pre: Pre,
  reach: Reach,
  half: Half,
  mood: Mood,
) {
  const { under, glass: clear, bolt } = COLORS[pre],
    all = curve(pre, reach),
    joint = jointAt(pre, reach),
    [from, to] = {
      root: [0, JOINT],
      tail: [JOINT, 1],
      whole: [0, 1],
    }[half],
    balls = all.slice(Math.round(from * STEPS), Math.round(to * STEPS) + 1),
    bright = mood === "calm" ? 0.55 : 0.95;
  if (half === "tail") ctx.translate(-joint.x, -joint.y);
  paintTubes(
    ctx,
    [
      {
        balls,
        material: ({ s, around, p, seen, light }) => {
          const along = lerp(from, to, s),
            c = glass(
              { seen, light, p, pool: 0.25 * along },
              {
                ...clear[mood],
                // Deep in the bell's light at the root, clearer to its tip.
                deep: under[mood].deep,
                body: along < 0.35 ? under[mood].body : clear[mood].body,
                solid: 0.88,
              },
            ),
            // A thread of lightning down its middle.
            stray =
              (noise({ x: along * 17, y: 0, z: 0 }, 9) - 0.5) * 1.5 +
              (noise({ x: along * 43, y: 0, z: 0 }, 4) - 0.5) * 0.7,
            off = Math.abs(Math.sin(around) * 0.9 - stray),
            thread =
              (smooth(0.24, 0.05, off) * 0.9 + smooth(0.75, 0.1, off) * 0.3) *
              bright *
              smooth(1, 0.75, along),
            [r, g, b] = lit(
              [c[0], c[1], c[2]],
              [bolt[0], bolt[1], bolt[2]],
              thread * 0.7,
            );
          return [r, g, b, Math.max(c[3] ?? 1, thread)];
        },
      },
    ],
    FRONT,
  );
}
