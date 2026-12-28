/**
 * Legs a scene bends itself, where turning the rig's stiff ones is not
 * enough: sitting seen from the side, running, lying, flying. Each grows from
 * the hip at the body's bottom, bends once, and is never longer than the leg
 * the game draws.
 */
import type { Facing } from "../../../apps/client/src/animation/controller";
import type { Placed } from "./stage";
import { BODY_ART_IN_RIG, type Studio } from "./studio";
import { placeOf, twoBones, type Armed, type Point } from "./arms";
import { mix } from "./time";
import type { LegPart } from "./limb-roots";
import { FOOT, type Toes } from "../props/foot";

export interface LegPose {
  leg: LegPart;
  /** The hip, and the ankle in the middle of its foot, on its own body: in rig units from
   *  its foot's line, x to the picture's right. */
  hip: Point;
  foot: Point;
  /** Which way its knee goes, from the hip to the foot: 1 to the picture's
   *  left of a leg that hangs. */
  knee?: 1 | -1;
  /** Where its toes point: ahead from the side, 0 toward us. */
  toes: Toes;
  /** How its sole is turned, 0 flat on the ground; along the leg if left out. */
  sole?: number;
  /** The near one, over its own body; the rest go under it. */
  near?: boolean;
}

/** The game's leg at rest, from its hip's joint to the ground, and its ankle
 *  over its sole, in rig units (plush/soft.ts, `stub`). */
export const LEG = { long: 12.25, ankle: FOOT.deep * BODY_ART_IN_RIG } as const;
/** As far as an ankle may be from its hip: no leg grows. */
const REACH = LEG.long - LEG.ankle;

/** How much of the bend between its two bones shows. */
const BENDS = 0.45;

export function bendLeg(studio: Studio, p: Placed, pose: LegPose) {
  const size = studio.sizeOf(p),
    from = placeOf(studio, p, pose.hip),
    sent = placeOf(studio, p, pose.foot);
  const { elbow, paw, goes } = twoBones(from, sent, REACH * size, pose.knee);
  const middle = { x: (from.x + paw.x) / 2, y: (from.y + paw.y) / 2 };
  return {
    who: p.id as Armed,
    from,
    // A leg this short and thick hardly bends.
    elbow: {
      x: mix(middle.x, elbow.x, BENDS),
      y: mix(middle.y, elbow.y, BENDS),
    },
    paw,
    toes: pose.toes,
    sole: pose.sole,
    size,
    long: (goes / size + LEG.ankle) / LEG.long,
  };
}

/** How high a hip and an ankle are over the ground they rest on. */
const LOW = 5.4;
/** How far a sitter's toes lean away from its body. */
const TOES_OUT = 0.16;
/** Where a leg's hip and ankle are, from standing to sitting: x ahead. */
const SITS = {
  far: {
    hip: [
      { x: 6, y: -10 },
      { x: 8.4, y: -LOW - 0.9 },
    ],
    foot: [
      { x: 6, y: -LOW },
      { x: 16, y: -LOW - 0.7 },
    ],
  },
  near: {
    hip: [
      { x: -6, y: -10 },
      { x: 4.4, y: -LOW },
    ],
    foot: [
      { x: -6, y: -LOW },
      { x: 12, y: -LOW },
    ],
  },
} as const;
/** On the ground, seen from the side, `k` of the way down: both legs along
 *  it, the far one a little ahead of the near one. */
export function sittingLegs(facing: "left" | "right", k: number): LegPose[] {
  const ahead = facing === "right" ? 1 : -1;
  const on = ([from, to]: readonly [Point, Point]): Point => ({
    x: ahead * mix(from.x, to.x, k),
    y: mix(from.y, to.y, k),
  });
  return (["far", "near"] as const).map((which) => ({
    leg: (which === "near") === ahead > 0 ? "legR" : "legL",
    hip: on(SITS[which].hip),
    foot: on(SITS[which].foot),
    knee: ahead > 0 ? -1 : 1,
    toes: ahead,
    // Toes up at the end of a leg along the floor, a little relaxed.
    sole: -ahead * (Math.PI / 2 - TOES_OUT) * k,
    near: which === "near",
  }));
}
/** Seen from the side, how far the hips of one who runs swing along with its
 *  legs, and how high they are. */
const HIPS = { apart: 3.8, up: -13.4 } as const;
/** How far a foot goes to the front and to the back of its hip, and how high
 *  it comes on its way forward, and how far its sole tips: heel first in front,
 *  on its toes behind. */
const STRIDES = { long: 6.4, lifts: 3.6, heel: 0.5 } as const;
/** Running, seen from the side: one foot pushes off behind while the other
 *  comes up in front. At `phase` 0 the far foot lands ahead; 2 PI is both of
 *  them once, and it goes down for one who runs backwards. */
export function runningLegs(
  facing: "left" | "right",
  phase: number,
  wide = 1,
): LegPose[] {
  const ahead = facing === "right" ? 1 : -1;
  return (["far", "near"] as const).map((which) => {
    const at = phase + (which === "far" ? 0 : Math.PI);
    const hip = HIPS.apart * wide * Math.cos(at);
    return {
      leg: (which === "near") === ahead > 0 ? "legR" : "legL",
      hip: { x: ahead * hip, y: HIPS.up },
      foot: {
        x: ahead * (hip + STRIDES.long * wide * Math.cos(at)),
        y: -LOW - STRIDES.lifts * wide * Math.max(0, -Math.sin(at)),
      },
      knee: ahead > 0 ? -1 : 1,
      toes: ahead,
      sole: -ahead * STRIDES.heel * wide * Math.cos(at),
      near: which === "near",
    };
  });
}
/** Off the ground, seen from the front: both hang from the hips, bent the
 *  same way, `kicks` one up and the other down. */
export const hangingLegs = (kicks = 0, wide = 3): LegPose[] =>
  ([-1, 1] as const).map((side) => ({
    leg: side < 0 ? "legL" : "legR",
    hip: { x: 5.4 * side, y: -9.4 },
    foot: { x: (5.4 + wide) * side, y: -2.6 - 1.6 * kicks * side },
    knee: side < 0 ? 1 : -1,
    toes: 0,
  }));
/** Drawn up in the air, seen from the side: a somersault. */
export function tuckedLegs(facing: "left" | "right"): LegPose[] {
  const ahead = facing === "right" ? 1 : -1;
  return sittingLegs(facing, 1).map((leg) => ({
    ...leg,
    hip: { x: ahead * (leg.near ? 1.5 : 5), y: -9 },
    foot: { x: ahead * (leg.near ? 6.5 : 11), y: leg.near ? -3.4 : -5 },
  }));
}
/** On the way from one pose of both legs to another. */
export const legsBetween = (
  from: readonly LegPose[],
  to: readonly LegPose[],
  k: number,
): LegPose[] =>
  to.map((leg) => {
    const was = from.find((it) => it.leg === leg.leg) ?? leg;
    const between = (a: Point, b: Point): Point => ({
      x: mix(a.x, b.x, k),
      y: mix(a.y, b.y, k),
    });
    return {
      ...leg,
      hip: between(was.hip, leg.hip),
      foot: between(was.foot, leg.foot),
    };
  });
/** The legs a figure's scene bends, or the way it sits does. */
export const legsOf = (
  { legs, sits = 0 }: Placed,
  facing: Facing,
): readonly LegPose[] =>
  legs ??
  (sits > 0 && (facing === "left" || facing === "right")
    ? sittingLegs(facing, sits)
    : []);
