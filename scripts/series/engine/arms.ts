/**
 * An arm the scene moves itself, where turning the rig's stiff one is not
 * enough: it hangs from the champion's own shoulder, bends at one elbow, and
 * is never longer than the arm the game draws. If a paw can't reach, bring
 * the body closer; nothing here can stretch (check-arms.mts looks at every
 * frame).
 */
import type { CharacterId } from "@arena/shared";
import { pawOnBag } from "./holding";
import { RESTING, type Armed } from "./resting";
import type { ShoulderAt } from "../props/furs";
import { onTorso } from "./on-torso";
import { BONES, SHOULDERS, type Bones } from "./skeleton";
import type { Placed } from "./stage";
import { BODY_ART_IN_RIG, type Studio } from "./studio";
import { mix } from "./time";

export interface Point {
  x: number;
  y: number;
}
export type ArmPart = "armL" | "armR";
/** Where an arm is drawn: with its own body, from the front under the torso as
 *  the rig's; on its belly; behind all of it; over what it holds, and the
 *  table or box it stands behind; or over those, but under what it holds. */
export type ArmLayer = "own" | "belly" | "behind" | "over" | "round";

export interface HeldNut {
  /** 1 as those in the bag. */
  big: number;
  /** How deep it sits in the paw, as a share of the arm's thickness. */
  sunk: number;
  /** How far it is out past the paw's middle, in the picture's units. */
  out?: number;
  /** On the open paw, before it: all of the nut is seen. */
  before?: boolean;
}
export interface ArmPose {
  arm: ArmPart;
  /** How its two bones are turned (arm-poses.ts has the ways there are). All
   *  that is under here but `nut` and `overFrom` is of the arms before them. */
  bones?: Bones;
  /** Where the middle of its paw goes, in the place's units; `on` its own
   *  body, in rig units from its foot; or how the whole arm is turned in the
   *  picture, 0 straight down and up at PI, more than 0 to the picture's
   *  right, and how far it is out, 1 at its full length. */
  paw?:
    | Point
    | { on: Point }
    | { turn: number; out?: number }
    // Or as the rig turns its own one just now; or on the bag it hugs.
    | "rests"
    | "hugs";
  /** Which way its elbow goes, seen from the shoulder to the paw: 1 to the
   *  picture's left of an arm that hangs. */
  elbow?: 1 | -1;
  layer?: ArmLayer;
  /** From this line down, in the place's units, it also lies over what its
   *  body stands behind: a lid. (With an arm of its own body's order.) */
  overFrom?: number;
  /** From the side, an arm round something with an upright edge, a box: all of
   *  it that is ahead of this line, in the place's units, lies over that. */
  overAhead?: number;
  /** It holds up one chestnut. */
  nut?: HeldNut;
  /** The shoulder, when the body itself is out of sight, wound in its tail or
   *  crouched behind something: where that body has it. */
  from?: Point;
}

/** The far shoulder of those the game draws with one arm from the side, in
 *  rig units from the near one: where Voltkit's is. */
const FAR_SHOULDER: Partial<Record<Armed, Point>> = {
  pyranda: { x: 7, y: -0.6 },
  mossloth: { x: 7.4, y: -0.8 },
};
/** From the side Voltkit's near arm lies clear of its scarf: this much from
 *  the joint its own turns about, which the scarf covers. */
const NEAR_SHOULDER: Partial<Record<Armed, Point>> = {
  voltkit: { x: 2, y: 2.6 },
};
/** From the front an arm laid over the torso leaves it this much further in
 *  than the rig's own turns: all of its round shoulder is on the body. */
const SHOULDER_IN: Partial<Record<Armed, Point>> = {
  pyranda: { x: 1.6, y: -2.4 },
  voltkit: { x: 2.2, y: 0 },
};
/** How far an arm that is turned some way is out, if its pose doesn't say:
 *  never quite straight. */
const HARDLY_BENT = 0.91;
/** The near one at rest from the side, in the game: how far forward from
 *  straight down, and how far out. */
const AT_REST = { turn: 0.32, out: 0.94 } as const;
/** How far out an arm is that hugs, at most: 1 is straight. */
const HUGS_OUT = 0.92;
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

function shoulderOf(
  studio: Studio,
  p: Placed,
  id: Armed,
  { arm, layer = "own" }: ArmPose,
) {
  const { figures } = studio,
    at = figures.joint(id, arm),
    facing = figures.facing(id),
    ahead = facing === "right" ? 1 : facing === "left" ? -1 : 0,
    // From either side the rig's armR is the near one, over the body.
    off = (arm === "armL" ? FAR_SHOULDER : NEAR_SHOULDER)[id];
  if (!ahead) {
    // (Pyranda's are always over it.)
    const over = layer !== "behind" && (layer !== "own" || id === "pyranda"),
      inward = (over && SHOULDER_IN[id]) || { x: 0, y: 0 };
    return placeOf(studio, p, {
      x: at.x - inward.x * (arm === "armR" ? 1 : -1),
      y: at.y + inward.y,
    });
  }
  if (!off) return placeOf(studio, p, at);
  return placeOf(studio, p, { x: at.x + ahead * off.x, y: at.y + off.y });
}
/** As far as that spot, but never at full stretch: a hug keeps its elbow. */
function softly(from: Point, spot: Point, id: Armed, size: number): Point {
  const far = Math.hypot(spot.x - from.x, spot.y - from.y) || 1,
    k = Math.min(1, (reachOf(id, size) * HUGS_OUT) / far);
  return { x: mix(from.x, spot.x, k), y: mix(from.y, spot.y, k) };
}
function restOf({ figures }: Studio, id: Armed, arm: ArmPart) {
  const ahead = figures.facing(id) === "right" ? 1 : -1,
    { turn, out } = AT_REST;
  return { turn: turn * ahead - figures.joint(id, arm).turn, out };
}
/** An arm on its bones: from its one shoulder, whatever the shot. */
function builtArm(
  studio: Studio,
  p: Placed,
  id: Armed,
  arm: ArmPart,
  { upper, fore }: Bones,
): BentArm {
  const { figures } = studio,
    size = studio.sizeOf(p),
    facing = figures.facing(p.id),
    fromUs = facing === "down",
    own = SHOULDERS[fromUs ? "front" : arm === "armR" ? "near" : "far"],
    // (On the viewer's left the front's is the right one, mirrored.)
    at = fromUs && arm === "armL" ? { x: 200 - own.x, y: own.y } : own,
    out = (fromUs ? arm === "armR" : facing === "right") ? 1 : -1,
    lean = figures.joint(id, "body").turn + (p.turn ?? 0),
    { half, ...long } = BONES[id],
    unit = size * BODY_ART_IN_RIG;
  const along = (from: Point, turned: number, bone: number): Point => {
    const turn = lean - (out * turned * Math.PI) / 180;
    return {
      x: from.x - Math.sin(turn) * bone * unit,
      y: from.y + Math.cos(turn) * bone * unit,
    };
  };
  const from = placeOf(studio, p, onTorso(figures, id, at)),
    elbow = along(from, upper, long.upper),
    paw = along(elbow, fore, long.fore);
  return {
    ...{ who: id, from, elbow, paw, size },
    wide: 2 * half * unit,
    long:
      ((long.upper + long.fore + half) * BODY_ART_IN_RIG) / RESTING[id].long,
    curls: out,
    short: 0,
  };
}
/** Bends one arm of whoever stands at `p`, posed already. */
export function bendArm(studio: Studio, p: Placed, pose: ArmPose) {
  const { figures } = studio,
    fromUs = figures.facing(p.id) === "down";
  const at: ShoulderAt = !fromUs
    ? "side"
    : pose.arm === "armL"
      ? "left"
      : "right";
  const lean = figures.joint(p.id, "body").turn + (p.turn ?? 0);
  return { ...bentArm(studio, p, pose), at, lean };
}
function bentArm(studio: Studio, p: Placed, pose: ArmPose): BentArm {
  const { id } = p,
    size = studio.sizeOf(p);
  if (!isArmed(id)) throw new Error(`${id}: no arm of its own is measured`);
  if (pose.bones) return builtArm(studio, p, id, pose.arm, pose.bones);
  if (!pose.paw)
    throw new Error(`${id}'s ${pose.arm}: neither bones nor a paw`);
  const from = pose.from ?? shoulderOf(studio, p, id, pose);
  if (pose.paw === "hugs") {
    const spot = pawOnBag(studio, p, pose.arm);
    return bend(id, size, from, softly(from, spot, id, size), pose.elbow);
  }
  const paw = pose.paw === "rests" ? restOf(studio, id, pose.arm) : pose.paw;
  if ("on" in paw)
    return bend(id, size, from, placeOf(studio, p, paw.on), pose.elbow);
  if (!("turn" in paw)) return bend(id, size, from, paw, pose.elbow);
  const goes = reachOf(id, size) * (paw.out ?? HARDLY_BENT);
  const sent = {
    x: from.x + Math.sin(paw.turn) * goes,
    y: from.y + Math.cos(paw.turn) * goes,
  };
  return bend(id, size, from, sent, pose.elbow);
}
