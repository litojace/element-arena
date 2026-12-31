/** Small ways to move that many shots share: a walk, a run, arms from one pose
 *  to the next, eyes that go somewhere, a shiver, a camera that goes along. */
import type { MoveStage } from "../../../../../apps/client/src/animation/champion-moves";
import { turning, strides } from "../../../engine/arm-poses";
import type { ArmPose } from "../../../engine/arms";
import { gaitAt, runOver } from "../../../engine/gait";
import type { Armed } from "../../../engine/resting";
import { RIG_TALL } from "../../../engine/studio";
import { clamp, ease, unsure } from "../../../engine/time";
import type { Actor } from "../cast/actors";
import { bows, leansBack } from "../cast/leaning";
import type { Lens } from "../kitchen/lens";

/** The eye goes so far to the picture's right, in units: near things pass
 *  quicker than far ones. */
export const trucked = (lens: Lens, by: number): Lens => ({
  ...lens,
  eye:
    lens.looks === "wall"
      ? { ...lens.eye, x: lens.eye.x + by }
      : { ...lens.eye, y: lens.eye.y - by },
});
/** From one view to the other, both along one wall. */
export const lensBetween = (a: Lens, b: Lens, k: number): Lens => {
  if (a.looks !== b.looks) throw new Error("No way from one wall to the other");
  const on = (from: number, to: number) => from + (to - from) * k;
  return {
    looks: a.looks,
    // (A longer lens by even factors: the way in looks even too.)
    focal: a.focal * (b.focal / a.focal) ** k,
    eye: {
      x: on(a.eye.x, b.eye.x),
      y: on(a.eye.y, b.eye.y),
      up: on(a.eye.up, b.eye.up),
    },
    middle: {
      x: on(a.middle.x, b.middle.x),
      y: on(a.middle.y, b.middle.y),
    },
  };
};

export interface ArmMove {
  at: number;
  arms: readonly ArmPose[];
  /** In so many seconds. */
  over?: number;
}
/** Arms that go from pose to pose. */
export function armsThrough([first, ...moves]: readonly ArmMove[], t: number) {
  let arms = [...first.arms];
  for (const { at, arms: to, over = 0.25 } of moves)
    if (t > at) arms = turning(arms, [...to], ease(t, at, at + over));
  return arms;
}
/** Where somebody looks from when: the last one that has begun. */
export function since<T>(
  told: readonly (readonly [at: number, it: T])[],
  t: number,
) {
  return told.filter(([at]) => at <= t).at(-1)?.[1];
}
/** Lids that hide the moment the eyes go elsewhere, at each of `at`. */
export const winksAt = (t: number, at: readonly number[]) =>
  Math.max(0, ...at.map((it) => 1 - Math.abs(t - it) / 0.09));

/** Eyes shut from `from` to `to`, down and up again as in a wink: behind them
 *  somebody turns. */
export const shutFrom = (t: number, from: number, to: number) =>
  t > from && t < to ? 1 : winksAt(t, [from, to]);

/** Uneasy on its feet, so many rig units to each side: slow, since an outline
 *  that shivers reads as a fault of the drawing (time.ts, `unsure`). */
export const wavers = (s: MoveStage, t: number, far: number) =>
  s.move(far * unsure(t), 0);

/** From 0 to 1 at an even pace, off and to rest within `ramp` seconds. */
export function evenly(t: number, from: number, to: number, ramp = 0.2) {
  const long = to - from,
    own = clamp(t - from, 0, long),
    r = Math.min(ramp, long / 2),
    top = 1 / (long - r);
  if (own < r) return (top * own * own) / (2 * r);
  if (own > long - r) return 1 - (top * (long - own) ** 2) / (2 * r);
  return top * (own - r / 2);
}

interface Walk {
  /** Along the picture, to the right, in the place's units. */
  from: number;
  to: number;
  start: number;
  end: number;
  facing: "left" | "right";
  /** On its toes, at a plod, at a walk, at a march, or running: at these two
   *  both feet leave the ground. */
  pace?: keyof typeof PACES;
  /** It is on its way already, or goes on past the end. */
  ramp?: number;
  /** How tall it is there: 1 in the kitchen. */
  tall?: number;
  /** Its feet go less far out, in rig units, where something is just ahead. */
  shorter?: { reach: number; keepsBehind: boolean };
  /** Its arms swing; or a scene has them. */
  swings?: number;
}
const PACES = {
  tiptoe: { step: 11, reach: 6.4, rises: 1.1, lifts: 4.6, leans: 3 },
  /** Few and heavy, its whole body in each: seen though its feet are not. */
  plod: { step: 16, reach: 8, rises: 2.6, lifts: 5.5, leans: -4 },
  walk: { step: 13, reach: 7, rises: 0.8, lifts: 2.4, leans: 0 },
  /** Quick, and few steps all the same, its knees high: in a hurry, and cross. */
  march: { step: 26, reach: 7.6, rises: 0.9, lifts: 4.4, leans: -3 },
  run: { step: 25, reach: 6.8, rises: 4.2, lifts: 4.4, leans: -11 },
  /** Short quick steps after what is just ahead, each foot set down. */
  scurry: { step: 14, reach: 6.6, rises: 1.6, lifts: 4, leans: -9 },
} as const;
/** Behind a box it pushes at a run: each step ends short of it, and no foot
 *  swings out over it before that. */
export const BEHIND_THE_BOX = { reach: 3.9, keepsBehind: true } as const;
/** One on its way at `t`: where along, and what its body does. */
export function walks(id: Armed, walk: Walk, t: number) {
  const { from, to, start, end, facing, pace = "walk", tall = 1 } = walk,
    { leans, ...step } = { ...PACES[pace], ...walk.shorter },
    k = evenly(t, start, end, walk.ramp),
    along = from + (to - from) * k,
    size = tall / RIG_TALL,
    way = runOver({ from, to, size, stops: true, ...step }),
    gait = gaitAt(way, { x: along, y: 0, size }, facing),
    goes =
      t > start && t < end ? Math.min(1, 6 * Math.min(k, 1 - k) + 0.15) : 0;
  return {
    along,
    goes,
    legs: gait.legs,
    arms: strides(id, gait.swing * goes * (walk.swings ?? 1)),
    act(s: MoveStage) {
      s.move(0, -gait.rise);
      leansBack(s, leans * goes);
      bows(s, 0.6 * leans * goes);
    },
  } satisfies Partial<Actor> & { along: number; goes: number };
}
