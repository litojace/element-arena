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
/** Where an arm is drawn: with its own body, in the rig's own order; folded
 *  on its belly, under its scarf and head; behind all of it; over it, and over the table or box it stands behind; or over
 *  those too, but round what it holds from behind (in the treehouse). */
export type ArmLayer = "own" | "belly" | "behind" | "over" | "round";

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
  /** From this line down, in the place's units, it also lies over what its
   *  body stands behind: a lid. (With an arm of its own body's order.) */
  overFrom?: number;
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
/** From the side Voltkit's near arm lies clear of its scarf: this much from
 *  the joint its own turns about, which the scarf covers. */
const NEAR_SHOULDER: Partial<Record<Armed, Point>> = {
  voltkit: { x: 2, y: 2.6 },
};
/** From the front Pyranda's arms turn about a point on its chest, where the
 *  game's two, hugging a nut, start: its shoulders are this much further out,
 *  at the body's sides, as everyone's are. */
const SHOULDER_OUT: Partial<Record<Armed, number>> = { pyranda: 1.6 };
/** How far an arm that is turned some way is out, if its pose doesn't say:
 *  never quite straight. */
const HARDLY_BENT = 0.91;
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

function shoulderOf(studio: Studio, p: Placed, id: Armed, arm: ArmPart) {
  const { figures } = studio,
    at = figures.joint(id, arm),
    facing = figures.facing(id),
    ahead = facing === "right" ? 1 : facing === "left" ? -1 : 0,
    // From either side the rig's armR is the near one, over the body.
    off = (arm === "armL" ? FAR_SHOULDER : NEAR_SHOULDER)[id];
  if (!ahead) {
    const out = (SHOULDER_OUT[id] ?? 0) * (arm === "armR" ? 1 : -1);
    return placeOf(studio, p, { x: at.x + out, y: at.y });
  }
  if (!off) return placeOf(studio, p, at);
  return placeOf(studio, p, { x: at.x + ahead * off.x, y: at.y + off.y });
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
  const goes = reachOf(id, size) * (paw.out ?? HARDLY_BENT);
  const sent = {
    x: from.x + Math.sin(paw.turn) * goes,
    y: from.y + Math.cos(paw.turn) * goes,
  };
  return bend(id, size, from, sent, pose.elbow);
}
