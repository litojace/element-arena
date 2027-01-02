// Fawnfare's skeleton: one body in three dimensions, which every view is
// seen from (CLAUDE.md, "Anatomy first": front, side and back have the same
// lengths, the same joint heights and the same parts). Measured on a jointed
// model in Blender (scripts/story/fawnfare-rig/blender/).
//
// A point of it is (f, h, s) in art units: `f` forward of the ground's
// middle, toward its nose; `h` above the ground; `s` to the side, away from
// the camera in the side view and to the right of the front view.
import type { Stage, View } from "./anatomy";

/** A point of the skeleton. */
export interface Point3 {
  f: number;
  h: number;
  s: number;
}
/** A point in the body's own plane, seen from its side. */
export type Sagittal = Pick<Point3, "f" | "h">;

/** One pair of legs: where it leaves the body, and its bones. */
export interface LegPlan {
  /** The joint under the body the leg's upper bone turns about. */
  top: Sagittal;
  /** Half the way between the pair: at the body, and on the ground. */
  side: number;
  /** The fetlock standing, just over the hoof. */
  fetlock: Sagittal;
  /** Its bones: top to knee (or hock), and that to the fetlock. */
  upper: number;
  cannon: number;
  /** Which way the joint between them bends: a knee forward, a hock back. */
  bend: 1 | -1;
  /** How much of a step the top makes too (a thigh swings at the hip). */
  follows: number;
}

export interface BodyPlan {
  fore: LegPlan;
  hind: LegPlan;
  /** How much its hooves stand out and its knees in: 1 newborn, 0 steady. */
  wobbly: number;
}

/** The fetlock's height over the ground, a hoof standing. */
export const FETLOCK = 4.6;
/**
 * How much of a distance along the ground goes up the picture: the ground is
 * seen from a little above, so a farther hoof stands higher.
 */
export const GROUND_RISE = 0.12;

const length = (a: Sagittal, b: Sagittal) => Math.hypot(a.f - b.f, a.h - b.h);

/** A pair whose bones are as long as its stance makes them. */
function legs(
  stance: { top: Sagittal; joint: Sagittal; fetlock: Sagittal },
  rest: Pick<LegPlan, "side" | "bend" | "follows">,
): LegPlan {
  const { top, joint, fetlock } = stance;
  return {
    top,
    fetlock,
    upper: length(top, joint),
    cannon: length(joint, fetlock),
    ...rest,
  };
}

/** `taller`: how much longer its legs are than a newborn's. */
function plan(taller: number, wobbly: number): BodyPlan {
  const up = (h: number, share: number) => h + taller * share;
  return {
    fore: legs(
      {
        top: { f: 21, h: up(34.5, 1) },
        // A knee never quite straight, so it has some way to go.
        joint: { f: 24, h: up(19, 0.5) },
        fetlock: { f: 21.5, h: FETLOCK },
      },
      { side: 9, bend: 1, follows: 0.12 },
    ),
    hind: legs(
      {
        top: { f: -14, h: up(33.5, 1) },
        joint: { f: -28, h: up(18, 0.5) },
        fetlock: { f: -23.5, h: FETLOCK },
      },
      { side: 12, bend: -1, follows: 0.3 },
    ),
    wobbly,
  };
}

export const BODY_PLANS: Record<Stage, BodyPlan> = {
  newborn: plan(0, 1),
  tuned: plan(3, 0.15),
};

/** The side view's x under the ground's middle; the others' is 100. */
export const SIDE_MIDDLE = 116;
/** The ground line the nearest hooves stand on. */
export const GROUND_Y = 169;

/** Where a point of the skeleton is in a view, in the art box. */
export function seen(view: View, p: Point3, plan: BodyPlan): [number, number] {
  const y = GROUND_Y - p.h;
  if (view === "left")
    return [
      SIDE_MIDDLE - p.f,
      y - (p.s + plan.hind.side) * GROUND_RISE,
    ];
  // The pair nearer the camera stands on the ground line.
  const near = view === "down" ? plan.fore : plan.hind;
  const toward = (p.f - near.fetlock.f) * (view === "down" ? 1 : -1);
  return [100 + p.s, y + toward * GROUND_RISE];
}
