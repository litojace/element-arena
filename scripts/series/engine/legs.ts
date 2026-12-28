/**
 * Legs a scene bends itself, where turning the rig's stiff ones is not
 * enough: sitting, running, lying, flying. Each grows from the hip at the
 * bottom of the pelvis, the same place on the body in every pose, bends once,
 * and is no longer than the leg the game draws. How a sitting body is built:
 * HANDOVER.md, "Sitting"; check-seats.mts holds them to it.
 */
import type { Facing } from "../../../apps/client/src/animation/controller";
import type { Placed } from "./stage";
import { BODY_ART_IN_RIG, type Studio } from "./studio";
import { placeOf, twoBones, type Point } from "./arms";
import { type Armed } from "./resting";
import { mix } from "./time";
import type { LegPart } from "./limb-roots";
import { FOOT, type Toes } from "../props/foot";
import { SEATED_LEG } from "../props/sitting-leg";

export interface LegPose {
  leg: LegPart;
  /** The hip, and the ankle in the middle of its foot, on its own body: in rig units from
   *  its foot's line, x to the picture's right. */
  hip: Point;
  foot: Point;
  /** Which way its knee goes, from the hip to the foot: 1 to the picture's
   *  left of a leg that hangs. */
  knee?: 1 | -1;
  /** Where its toes point: ahead from the side, 0 toward us, "up" of one who
   *  sits with its soles to us. */
  toes: Toes;
  /** How its sole is turned, 0 flat on the ground; along the leg if left out. */
  sole?: number;
  /** Over its own body; the rest go under it. */
  near?: boolean;
  /** Down on its seat: it goes where the body's bottom goes. */
  seated?: boolean;
}

/** The game's leg at rest, from its hip's joint to the ground, and its ankle
 *  over its sole, in rig units (plush/soft.ts, `stub`). */
export const LEG = { long: 12.25, ankle: FOOT.deep * BODY_ART_IN_RIG } as const;
/** As long as one may be, against that, from the hip to its sole. */
const LONGEST = 1.08;
/** As far as an ankle may be from its hip: no leg grows. */
const REACH = LEG.long * LONGEST - LEG.ankle;

/** How much of the bend between its two bones shows. */
const BENDS = 0.45;
/** How high the knee of a leg along the ground is over the line from its hip
 *  to its ankle, in rig units. */
const KNEE_UP = 1.5;

/** A sitter's hips are in its pelvis, wherever that is just now: it hops with
 *  a fright, or leans over. */
function seatedAt(studio: Studio, p: Placed, { x, y }: Point): Point {
  const { bottom } = studio.figures.torso(p.id);
  return { x: x + bottom.x, y: y + bottom.y - GROUND };
}
export function bendLeg(studio: Studio, p: Placed, pose: LegPose) {
  const at = (joint: Point) =>
    placeOf(studio, p, pose.seated ? seatedAt(studio, p, joint) : joint);
  const size = studio.sizeOf(p),
    from = at(pose.hip),
    sent = at(pose.foot);
  const { elbow, paw, goes } = twoBones(from, sent, REACH * size, pose.knee);
  const middle = { x: (from.x + paw.x) / 2, y: (from.y + paw.y) / 2 };
  return {
    who: p.id as Armed,
    from,
    // A leg this short and thick hardly bends.
    elbow: pose.seated
      ? { x: middle.x, y: middle.y - KNEE_UP * size }
      : {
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

/** The ground, in rig units under a figure's own line: where the soles of
 *  one who stands are, and the bottom of one who sits. */
export const GROUND = 2.2;
/** Where the game hangs its legs, standing: from the side the far one ahead,
 *  from the front one on each side (animation/assets.ts, the pivots). */
const HIPS = { side: 5.2, front: 7.3, up: -8.8 } as const;
/** An ankle over a sole that is flat on the ground. */
const FLAT = GROUND - LEG.ankle;

/** How far a sitter's toes lean away from its body. */
const TOES_OUT = 0.3;
/**
 * Where a sitter's legs are: the hip so far `ahead` of the middle of its
 * bottom, and the leg so far `up` the picture from the ground that is on. The hips are in the torso's
 * lowest quarter, by the buttocks; thigh, calf and heel lie on that ground.
 */
const SITS = {
  far: { ahead: 5, up: 0.7 },
  near: { ahead: 1, up: 0 },
} as const;
const HIP_UP = SEATED_LEG.hip * BODY_ART_IN_RIG,
  HEEL_UP = 5.2,
  THIGH = SEATED_LEG.ankle * BODY_ART_IN_RIG;
const STANDS = { far: HIPS.side, near: -HIPS.side } as const;
/** On the ground, seen from the side, `k` of the way down: both legs along
 *  it, the far one a little ahead of the near one. */
export function sittingLegs(facing: "left" | "right", k: number): LegPose[] {
  const ahead = facing === "right" ? 1 : -1;
  return (["far", "near"] as const).map((which) => {
    const sits = SITS[which],
      stands = STANDS[which];
    return {
      leg: (which === "near") === ahead > 0 ? "legR" : "legL",
      hip: {
        x: ahead * mix(stands, sits.ahead, k),
        y: mix(HIPS.up, GROUND - sits.up - HIP_UP, k),
      },
      foot: {
        x: ahead * mix(stands, sits.ahead + THIGH, k),
        y: mix(FLAT, GROUND - sits.up - HEEL_UP, k),
      },
      knee: ahead > 0 ? -1 : 1,
      toes: ahead,
      // Toes up at the end of a leg along the floor, a little relaxed.
      sole: -ahead * (Math.PI / 2 - TOES_OUT) * k,
      near: which === "near",
      seated: k >= 1,
    };
  });
}
/** The same from the front: from the bottom's two corners toward us, and a
 *  little outward; soles to us, heels down, the belly between them. */
const TOWARD_US = {
  hip: { out: 7.6, up: 4.4 },
  ankle: { out: 11, up: 4.9 },
  turned: 0.3,
} as const;
export const sittingLegsToUs = (): LegPose[] =>
  ([-1, 1] as const).map((side) => {
    const { hip, ankle, turned } = TOWARD_US;
    return {
      leg: side < 0 ? "legL" : "legR",
      hip: { x: side * hip.out, y: GROUND - hip.up },
      foot: { x: side * ankle.out, y: GROUND - ankle.up },
      toes: "up",
      sole: side * turned,
      near: true,
      seated: true,
    };
  });

/** Seen from the side, how far the hips of one who runs swing along with its
 *  legs. */
const SWINGS = 3.8;
/** How far a foot goes to the front and to the back of its hip, how high it
 *  comes on its way forward and at its last push, and how far its sole tips:
 *  heel first in front, on its toes behind. */
const STRIDES = { long: 5.4, lifts: 2.4, pushes: 1.6, heel: 0.5 } as const;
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
    const at = phase + (which === "far" ? 0 : Math.PI),
      along = Math.cos(at) * wide;
    return {
      leg: (which === "near") === ahead > 0 ? "legR" : "legL",
      hip: { x: ahead * SWINGS * along, y: HIPS.up },
      foot: {
        x: ahead * (SWINGS + STRIDES.long) * along,
        y:
          FLAT -
          STRIDES.lifts * wide * Math.max(0, -Math.sin(at)) -
          STRIDES.pushes * Math.max(0, -along),
      },
      knee: ahead > 0 ? -1 : 1,
      toes: ahead,
      sole: -ahead * STRIDES.heel * along,
      near: which === "near",
    };
  });
}
/** Off the ground, seen from the front: both hang from the hips, bent the
 *  same way, `kicks` one up and the other down. */
export const hangingLegs = (kicks = 0, wide = 3): LegPose[] =>
  ([-1, 1] as const).map((side) => ({
    leg: side < 0 ? "legL" : "legR",
    hip: { x: (HIPS.front - 1.4) * side, y: HIPS.up },
    foot: {
      x: (HIPS.front - 1.4 + wide) * side,
      y: HIPS.up + 6.8 - 1.6 * kicks * side,
    },
    knee: side < 0 ? 1 : -1,
    toes: 0,
  }));
/** Drawn up in the air, seen from the side: a somersault. */
export function tuckedLegs(facing: "left" | "right"): LegPose[] {
  const ahead = facing === "right" ? 1 : -1;
  return sittingLegs(facing, 1).map((leg) => ({
    ...leg,
    seated: false,
    hip: { x: ahead * (leg.near ? 0 : 3.6), y: -7 },
    foot: { x: ahead * (leg.near ? 6.5 : 10.5), y: leg.near ? -3.4 : -5 },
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
      seated: leg.seated && k >= 1,
      hip: between(was.hip, leg.hip),
      foot: between(was.foot, leg.foot),
    };
  });
/** The legs a figure's scene bends, or the way it sits does. (From the front
 *  only once it is down: on the way the rig's own two turn.) */
export function legsOf(
  { legs, sits = 0 }: Placed,
  facing: Facing,
): readonly LegPose[] {
  if (legs) return legs;
  if (!sits || facing === "up") return [];
  if (facing === "down") return sits < 1 ? [] : sittingLegsToUs();
  return sittingLegs(facing, sits);
}
