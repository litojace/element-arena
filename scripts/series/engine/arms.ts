/**
 * An arm the scene moves itself, where turning the rig's stiff one is not
 * enough: it hangs from the champion's own shoulder, bends at one elbow, and
 * is never longer than the arm the game draws. If a paw can't reach, bring
 * the body closer; nothing here can stretch (check-arms.mts looks at every
 * frame).
 */
import { isAcross } from "./across";
import type { Point as EdgePoint } from "./perspective";
import type { CharacterId } from "@arena/shared";
import { RESTING, type Armed } from "./resting";
import type { ShoulderAt } from "../props/furs";
import type { Sleeve } from "../props/sleeve";
import { shoulderOn } from "./shoulder";
import {
  boneEnd,
  bonesOnto,
  bonesTo,
  foldedBack,
  type Reach,
  type Side,
} from "./reach";
import { between, BONES, type Bones } from "./skeleton";
import type { Placed } from "./stage";
import { mix } from "./time";
import { BODY_ART_IN_RIG, type Studio } from "./studio";

export interface Point {
  x: number;
  y: number;
}
export type ArmPart = "armL" | "armR";
/** Where an arm is drawn: with its own body, from the front under the torso as
 *  the rig's; behind all of it; over what it holds, and the
 *  table or box it stands behind; or over those, but under what it holds. */
export type ArmLayer = "own" | "behind" | "over" | "round";

export interface HeldNut {
  /** 1 as those in the bag. */
  big: number;
  /** How deep it sits in the paw, as a share of the arm's thickness. */
  sunk: number;
  /** How far it is out past the paw's middle, in the picture's units. */
  out?: number;
  /** On the open paw, before it: all of the nut is seen. */
  before?: boolean;
  /** Turned about its middle in the picture, in degrees. */
  turn?: number;
  /** A bite of it is gone. */
  bitten?: boolean;
}
export interface ArmPose {
  arm: ArmPart;
  /** How its two bones are turned (arm-poses.ts has the ways there are). */
  bones: Bones;
  /** Or its paw stays on this spot of the place, whatever its body does: all of
   *  it at 1, and on the way there from `bones` below that. */
  rests?: {
    on: EdgePoint;
    much: number;
    /** Its elbow is behind it, not ahead: it carries its body. */
    elbowBack?: boolean;
    /** It may stretch by such a share of its length to get there. */
    gives?: number;
  };
  layer?: ArmLayer;
  /** From this edge down (edge.ts), in the place's units, all of it also lies
   *  over what its body stands behind: a lid. (With an arm of its own body's
   *  order.) */
  overEdge?: readonly EdgePoint[];
  /** From the side, an arm round something with an upright edge, a box: all of
   *  it that is ahead of this line, in the place's units, lies over that. */
  overAhead?: number;
  /** It holds up one chestnut. */
  nut?: HeldNut;
  /** How its sleeve lies, if not as one that hangs. */
  sleeve?: Pick<Sleeve, "ends" | "flares">;
}

const isArmed = (id: CharacterId): id is Armed => id in RESTING;

/** Where a spot on a figure, in rig units from its foot, is in its place. */
export function placeOf(studio: Studio, p: Placed, at: Point): Point {
  const s = studio.sizeOf(p),
    x = at.x * s,
    y = at.y * s;
  if (!p.turn) return { x: p.x + x, y: p.y + y };
  const cos = Math.cos(p.turn),
    sin = Math.sin(p.turn),
    up = y + p.tall / 2;
  return {
    x: p.x + x * cos - up * sin,
    y: p.y - p.tall / 2 + x * sin + up * cos,
  };
}

/** Two bones of one length from `from` toward `sent`, `reach` together: the
 *  elbow stands off the line between the ends. */
export function twoBones(
  from: Point,
  sent: Point,
  reach: number,
  elbow: 1 | -1 = 1,
) {
  const far = Math.hypot(sent.x - from.x, sent.y - from.y) || 0.001,
    goes = Math.min(far, reach),
    along = { x: (sent.x - from.x) / far, y: (sent.y - from.y) / far };
  const off = Math.sqrt((reach / 2) ** 2 - (goes / 2) ** 2) * elbow;
  return {
    far,
    goes,
    elbow: {
      x: from.x + (along.x * goes) / 2 - along.y * off,
      y: from.y + (along.y * goes) / 2 + along.x * off,
    },
    paw: { x: from.x + along.x * goes, y: from.y + along.y * goes },
  };
}
/** An arm from a shoulder toward `sent`, of whoever is drawn at `size` (the
 *  place's units a rig unit): as far as it goes, and no further. */
export function bend(
  who: Armed,
  size: number,
  from: Point,
  sent: Point,
  elbow: 1 | -1 = 1,
) {
  const { long, wide } = RESTING[who];
  const reach = reachOf(who, size);
  const { far, goes, ...ends } = twoBones(from, sent, reach, elbow);
  return {
    who,
    from,
    ...ends,
    wide: wide * size,
    /** The place's units a rig unit, where it is. */
    size,
    /** From the shoulder to the paw's far end, against the game's resting
     *  arm: 1 is as long. */
    long: (goes / size + wide / 2) / long,
    /** The side its paw closes to, seen along the arm. */
    curls: elbow,
    /** How far the paw stays short of where it was sent, in rig units. */
    short: (far - goes) / size,
  };
}
/** An arm as it is drawn: along its middle, from the shoulder to the paw. */
export type BentArm = ReturnType<typeof bend>;
/** From a shoulder to the middle of its paw's round end, at most. */
const reachOf = (who: Armed, size: number) =>
  (RESTING[who].long - RESTING[who].wide / 2) * size;

/** How its bones go to a spot it rests on. */
function reachFor(
  from: Point,
  spot: Point,
  whole: Bones,
  on: { lean: number; out: Side },
  { overEdge, elbowBack }: Pick<ArmPose, "overEdge"> & { elbowBack?: boolean },
) {
  const reach = (overEdge ? bonesOnto : bonesTo)(from, spot, whole, on);
  return elbowBack ? foldedBack(from, spot, reach, on) : reach;
}

/** How much longer than it is an arm is drawn, to end where it was sent. */
const growsTo = ({ short }: Reach, { upper, fore }: Bones, gives = 0) =>
  1 + Math.min(gives, Math.max(0, short) / (upper + fore));

/** An arm from its one shoulder, whatever the shot. */
function builtArm(
  studio: Studio,
  p: Placed,
  id: Armed,
  { arm, bones, rests, overEdge }: ArmPose,
): BentArm {
  const { figures } = studio,
    from = placeOf(studio, p, shoulderOn(figures, id, arm)),
    size = studio.sizeOf(p),
    facing = figures.facing(p.id),
    fromUs = isAcross(facing),
    out: Side = (fromUs ? arm === "armR" : facing === "right") ? 1 : -1,
    lean = figures.joint(id, "body").turn + (p.turn ?? 0),
    { half, ...long } = BONES[id],
    unit = size * BODY_ART_IN_RIG,
    on = { lean, out },
    whole = { upper: long.upper * unit, fore: long.fore * unit },
    spot = { x: rests?.on[0] ?? 0, y: rests?.on[1] ?? 0 },
    there = rests && reachFor(from, spot, whole, on, { ...rests, overEdge }),
    { upper, fore } = there ? between(bones, there.bones, rests.much) : bones,
    grown = there ? growsTo(there, whole, rests.gives) : 1,
    looks = there ? mix(1, there.looks * grown, rests.much) : 1,
    drawn = { upper: whole.upper * looks, fore: whole.fore * looks },
    elbow = boneEnd(from, upper, drawn.upper, on),
    paw = boneEnd(elbow, fore, drawn.fore, on);
  return {
    ...{ who: id, from, elbow, paw, size },
    wide: 2 * half * unit,
    long:
      (((long.upper + long.fore) * looks + half) * BODY_ART_IN_RIG) /
      RESTING[id].long,
    curls: out,
    short: there
      ? ((there.short - (grown - 1) * (whole.upper + whole.fore)) *
          rests.much) /
        size
      : 0,
  };
}
/** Bends one arm of whoever stands at `p`, posed already. */
export function bendArm(studio: Studio, p: Placed, pose: ArmPose) {
  const { figures } = studio,
    fromUs = isAcross(figures.facing(p.id));
  const at: ShoulderAt = !fromUs
    ? "side"
    : pose.arm === "armL"
      ? "left"
      : "right";
  const lean = figures.joint(p.id, "body").turn + (p.turn ?? 0);
  return { ...bentArm(studio, p, pose), at, lean };
}
function bentArm(studio: Studio, p: Placed, pose: ArmPose): BentArm {
  if (!isArmed(p.id)) throw new Error(`${p.id}: no arm of its own is measured`);
  return builtArm(studio, p, p.id, pose);
}
