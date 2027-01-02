// Fawnfare's four legs: which is which in each view, and where the joints of
// each are for a hoof at a place. Two bones and a hoof, so a leg bends where
// a fawn's does, keeps its lengths and never comes apart.
import type { View } from "./anatomy";
import type { BodyPlan, LegPlan, Point3, Sagittal } from "./body-plan";

/** A leg of its own: its left is the side nearer you as it faces left. */
export type LegName = "foreL" | "foreR" | "hindL" | "hindR";
export const LEG_NAMES: readonly LegName[] = [
  "hindR",
  "foreR",
  "foreL",
  "hindL",
];
/** A leg's name among the parts of a view. */
export const legPart = (leg: LegName) =>
  `leg${leg[0].toUpperCase()}${leg.slice(1)}`;
export const isFore = (leg: LegName) => leg.startsWith("fore");

/** Whether a leg is farther from the camera than its pair, or than the other pair. */
export function isFar(leg: LegName, view: View) {
  if (view === "left") return leg.endsWith("R");
  return view === "down" ? !isFore(leg) : isFore(leg);
}

/**
 * Which side a leg is on in a view: facing left its right legs are away from
 * the camera; facing you its right is on your left; from behind, on your right.
 */
export function sideOf(leg: LegName, view: View): 1 | -1 {
  const right = leg.endsWith("R");
  return right === (view === "down") ? -1 : 1;
}

/** What a pose asks of a leg. */
export interface LegPose {
  /** Its fetlock from where it stands: forward, and up. */
  f: number;
  h: number;
  /** Out from the body (+) or in, on the ground. */
  out: number;
  /** The hoof's own turn (radians): + its toe down. */
  toe: number;
}
export const STANDS: Readonly<LegPose> = { f: 0, h: 0, out: 0, toe: 0 };

/** A leg's joints in space, and how far its bones are drawn out (1: not). */
export interface LegJoints {
  top: Point3;
  joint: Point3;
  fetlock: Point3;
  stretch: number;
}

/** Where two bones meet between `a` and `b`, bending forward (1) or back. */
function jointBetween(
  a: Sagittal,
  b: Sagittal,
  { upper, cannon, bend }: LegPlan,
) {
  const df = b.f - a.f,
    dh = b.h - a.h;
  const far = Math.hypot(df, dh);
  const stretch = Math.max(1, far / (upper + cannon));
  const d = Math.min(
    Math.max(far, Math.abs(upper - cannon) + 0.01),
    upper + cannon,
  );
  const along = (upper * upper - cannon * cannon + d * d) / (2 * d);
  const off = Math.sqrt(Math.max(0, upper * upper - along * along)) * bend;
  const uf = df / (far || 1),
    uh = dh / (far || 1);
  return {
    stretch,
    at: {
      f: a.f + (uf * along - uh * off) * stretch,
      h: a.h + (uh * along + uf * off) * stretch,
    },
  };
}

/** A hoof in the air goes no farther from its leg's top than this much of the
 *  leg's length; one on the ground stays where it stands. */
const REACH = 1.03;
function withinReach(
  fetlock: Sagittal,
  top: Sagittal,
  { upper, cannon, fetlock: stands }: LegPlan,
): Sagittal {
  const far = Math.hypot(fetlock.f - top.f, fetlock.h - top.h);
  const most = (upper + cannon) * REACH;
  if (fetlock.h <= stands.h || far <= most) return fetlock;
  const k = most / far;
  return {
    f: top.f + (fetlock.f - top.f) * k,
    h: Math.max(stands.h, top.h + (fetlock.h - top.h) * k),
  };
}

/**
 * A leg's joints for a pose: `carried` takes a point of the body to where the
 * pose has the body.
 */
export function legJoints(
  plan: BodyPlan,
  leg: LegName,
  view: View,
  pose: LegPose,
  carried: (p: Sagittal) => Sagittal,
): LegJoints {
  const bones = isFore(leg) ? plan.fore : plan.hind;
  const side = sideOf(leg, view) * bones.side;
  const way = Math.sign(side);
  const at = carried(bones.top);
  const top = { f: at.f + pose.f * bones.follows, h: at.h };
  const fetlock = withinReach(
    {
      f: bones.fetlock.f + pose.f,
      h: bones.fetlock.h + pose.h,
    },
    top,
    bones,
  );
  const { at: joint, stretch } = jointBetween(top, fetlock, bones);
  return {
    stretch,
    top: { ...top, s: side },
    joint: {
      ...joint,
      s: side - way * plan.wobbly * 1.6 + way * pose.out * 0.4,
    },
    fetlock: { ...fetlock, s: side + way * (plan.wobbly * 1.8 + pose.out) },
  };
}
