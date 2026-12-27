/**
 * An arm the scene moves itself, where turning the rig's stiff one is not
 * enough: it hangs from the champion's own shoulder, bends at one elbow, and
 * is never longer than the arm the game draws. If a paw can't reach, bring
 * the body closer; nothing here can stretch (check-arms.mts looks at every
 * frame).
 */
import type { CharacterId } from "@arena/shared";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

export interface Point {
  x: number;
  y: number;
}
export type ArmPart = "armL" | "armR";
/** Where an arm is drawn: with its own body, in the rig's own order; behind
 *  all of it; over it, and over the table or box it stands behind; or over
 *  those too, but round what it holds from behind (in the treehouse). */
export type ArmLayer = "own" | "behind" | "over" | "round";

export interface ArmPose {
  arm: ArmPart;
  /** Where the middle of its paw goes, in the place's units; `on` its own
   *  body, in rig units from its foot; or how the whole arm is turned in the
   *  picture, 0 straight down and up at PI, more than 0 to the picture's
   *  right, and how far it is out, 1 at its full length. */
  paw: Point | { on: Point } | { turn: number; out?: number };
  /** Which way its elbow goes, seen from the shoulder to the paw: 1 to the
   *  picture's left of an arm that hangs. */
  elbow?: 1 | -1;
  layer?: ArmLayer;
  /** It holds up one chestnut. */
  nut?: boolean;
  /** The shoulder, when the body itself is out of sight, wound in its tail or
   *  crouched behind something: where that body has it. */
  from?: Point;
}

/**
 * The game's own arms at rest, in rig units: straight from the shoulder's
 * joint to the paw's far end, and how thick. Measured on the everyday
 * drawings, without the nut Pyranda holds.
 */
export const RESTING = {
  voltkit: { long: 16.3, wide: 7 },
  pyranda: { long: 15.6, wide: 7.4 },
  mossloth: { long: 19.5, wide: 7.6 },
} as const satisfies Partial<Record<CharacterId, object>>;
export type Armed = keyof typeof RESTING;
/** The far shoulder of those the game draws with one arm from the side, in
 *  rig units from the near one: where Voltkit's is. */
const FAR_SHOULDER: Partial<Record<Armed, Point>> = {
  pyranda: { x: 7, y: -0.6 },
  mossloth: { x: 7.4, y: -0.8 },
};
const isArmed = (id: CharacterId): id is Armed => id in RESTING;

/** Where a spot on a figure, in rig units from its foot, is in its place. */
export function placeOf(studio: Studio, p: Placed, at: Point): Point {
  const s = studio.sizeOf(p),
    x = at.x * s,
    y = at.y * s * (p.hangs ? -1 : 1);
  if (!p.turn) return { x: p.x + x, y: p.y + y };
  const cos = Math.cos(p.turn),
    sin = Math.sin(p.turn),
    up = y + p.tall / 2;
  return {
    x: p.x + x * cos - up * sin,
    y: p.y - p.tall / 2 + x * sin + up * cos,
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
  const far = Math.hypot(sent.x - from.x, sent.y - from.y) || 0.001,
    goes = Math.min(far, reach),
    along = { x: (sent.x - from.x) / far, y: (sent.y - from.y) / far };
  // Two bones of one length: the elbow stands off the line between the ends.
  const off = Math.sqrt((reach / 2) ** 2 - (goes / 2) ** 2) * elbow;
  return {
    who,
    from,
    elbow: {
      x: from.x + (along.x * goes) / 2 - along.y * off,
      y: from.y + (along.y * goes) / 2 + along.x * off,
    },
    paw: { x: from.x + along.x * goes, y: from.y + along.y * goes },
    wide: wide * size,
    /** From the shoulder to the paw's far end, against the game's resting
     *  arm: 1 is as long. */
    long: (goes / size + wide / 2) / long,
    /** How far the paw stays short of where it was sent, in rig units. */
    short: (far - goes) / size,
  };
}
/** An arm as it is drawn: along its middle, from the shoulder to the paw. */
export type BentArm = ReturnType<typeof bend>;
/** From a shoulder to the middle of its paw's round end, at most. */
const reachOf = (who: Armed, size: number) =>
  (RESTING[who].long - RESTING[who].wide / 2) * size;

function shoulderOf(studio: Studio, p: Placed, id: Armed, arm: ArmPart) {
  const { figures } = studio,
    at = figures.joint(id, arm),
    facing = figures.facing(id),
    // From the side the far arm is the one ahead of the other.
    ahead = facing === "right" ? 1 : facing === "left" ? -1 : 0,
    far = arm === (ahead > 0 ? "armL" : "armR") ? FAR_SHOULDER[id] : undefined;
  if (!ahead || !far) return placeOf(studio, p, at);
  return placeOf(studio, p, { x: at.x + ahead * far.x, y: at.y + far.y });
}
/** Bends one arm of whoever stands at `p`, posed already. */
export function bendArm(studio: Studio, p: Placed, pose: ArmPose): BentArm {
  const { id } = p,
    size = studio.sizeOf(p);
  if (!isArmed(id)) throw new Error(`${id}: no arm of its own is measured`);
  const from = pose.from ?? shoulderOf(studio, p, id, pose.arm);
  const { paw } = pose;
  if ("on" in paw)
    return bend(id, size, from, placeOf(studio, p, paw.on), pose.elbow);
  if (!("turn" in paw)) return bend(id, size, from, paw, pose.elbow);
  const goes = reachOf(id, size) * (paw.out ?? 1);
  const sent = {
    x: from.x + Math.sin(paw.turn) * goes,
    y: from.y + Math.cos(paw.turn) * goes,
  };
  return bend(id, size, from, sent, pose.elbow);
}
