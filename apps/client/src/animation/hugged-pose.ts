import { PROPORTIONS, proportioned } from "../art/creature-scale";
import { HUG } from "../champion-redesign/plush/raised-arm";
import { unframed } from "../champion-redesign/frame";
import type { RestingHold } from "../champion-redesign/registry";
import { LOWERED_AT, RAISED_AT } from "../champion-redesign/rig-limbs";
import type { Facing } from "./controller";

/**
 * Where a hugged thing that has an up (art/hugged-piece.ts) is while its arm
 * moves: it goes with the paw and stays upright on it, as a cake or a pail of
 * water would, and only gives a few degrees with the arm. The battle's rig
 * (hugged-thing.ts) and the Plaza's (plaza/plaza-rig.ts) both ask here.
 *
 * It all follows from the arm's pose, so nothing snaps as the arm's raised
 * drawing takes over from the resting one, or gives way again.
 */
type Point = readonly [x: number, y: number];
/** How a thing lies in its paw, in a view (art units). */
export interface HuggedGrip {
  /** The point of its picture that the paw has. */
  at: Point;
  /** From the arm's joint to that point, on the arm as it rests and raised. */
  rest: Point;
  raised: Point;
  /** From the joint to its own resting paw, which the raised palm takes over
   *  from. */
  paw: Point;
  /** From there to where it stands on the open palm of an arm held out level. */
  stands: Point;
  /** How much higher it stands once that arm hangs: the paw is under it then,
   *  not beside it, and a thing its size would hide it all. */
  clears: number;
  /** The palm faces us, and it stands in front of that; else behind the paw. */
  palm: boolean;
  /** How its resting paw has it meanwhile (Redesign.hugsHeld). */
  hold: RestingHold;
}

/** What a thing stands up by, at least, on the paw of an arm that hangs (art
 *  units). */
const HANGS_UP = 12;

/** The paw that hugs: from the front the one that strikes less, else the near. */
export const huggingArm = (dir: Facing) =>
  dir === "up" ? undefined : dir === "down" ? "armL" : "armR";

/** `joint`: the arm's, in the finished picture. `restsAt`: where
 *  the rig's raised arm starts from the front, on the viewer's right (the
 *  body's art units). */
export function huggedGrip(
  dir: Exclude<Facing, "up">,
  joint: Point,
  lift: number,
  restsAt: Point = unframed(HUG.down.seat.rest),
  hold: RestingHold = "grips",
): HuggedGrip {
  const view = dir === "down" ? "down" : "left",
    { seat, lies } = HUG[view],
    { s } = PROPORTIONS.armL,
    // The left arm from the front is the right one mirrored, and so is the
    // whole of the right view.
    over = ([x, y]: Point): Point => [200 - x, y],
    drawn = (at: Point) =>
      proportioned("armL", ...unframed(at)) as unknown as Point,
    at = drawn(dir === "right" ? over(seat.rest) : seat.rest),
    palm = drawn(dir === "left" ? seat.raised : over(seat.raised)),
    from = ([x, y]: Point): Point => [x - joint[0], y - joint[1]];
  return {
    at,
    rest: from(at),
    raised: from(palm),
    paw:
      dir === "down"
        ? from(over(proportioned("armL", ...restsAt) as unknown as Point))
        : from(palm),
    stands: [
      lies.inward * s * (dir === "right" ? -1 : 1),
      -(lies.up + (view === "down" ? lift : 0)) * s,
    ],
    clears: view === "down" ? Math.max(0, HANGS_UP - lift) * s : 0,
    palm: dir === "down",
    hold,
  };
}

/** The arm as it is drawn: turned about its joint by all its pose gives it. */
export interface DrawnArm {
  rotation: number;
  /** Its size across and along it, 1 as it rests. */
  scaleX: number;
  scaleY: number;
  raised: boolean;
  /** How far the pose turns it, as its resting drawing would be: a raised one
   *  is turned some more to start where that was (rig-limbs.ts). */
  turn: number;
}
/** How much it gives with the arm (radians). */
const GIVES = 0.09;
/** Between these turns (radians) it goes from between the paws onto its own one.
 *  From the front only as it opens: swung in, as in a clap, both paws keep it.
 *  It is there before the raised drawing ever shows, since one
 *  paw has it then; in profile the near paw never lets go, and it moves with the
 *  raised drawing. */
const SLIDE = {
  front: [0.12, LOWERED_AT],
  profile: [RAISED_AT, 0.85],
} as const;
/** An arm held out level from the front (radians), and how much of what it
 *  misses of that the thing stands out to the side: clear of a wide cheek. */
const LEVEL = (HUG.down.seat.turn * Math.PI) / 180,
  OUT = 0.6;

/** How far of that way, and of standing out, a resting paw takes it: one that
 *  grips it from in front leaves the rest to the hand as it opens. */
const RESTING = {
  grips: { way: 0.5, out: OUT },
  "on-top": { way: 1, out: 0.35 },
} as const;

const turned = ([x, y]: Point, by: number): Point => {
  const cos = Math.cos(by),
    sin = Math.sin(by);
  return [x * cos - y * sin, x * sin + y * cos];
};
/** How far along that way it is, eased. */
function settled(raise: number, [from, to]: readonly [number, number]) {
  const k = Math.min(1, Math.max(0, (raise - from) / (to - from)));
  return k * k * (3 - 2 * k);
}

/**
 * Where its `at` goes from the arm's joint (art units), its turn, and whether
 * it is over its arm. `leans`: how far the body carries the arm round with it.
 */
export function huggedPose(
  { rest, raised, paw, stands, clears, palm, hold }: HuggedGrip,
  arm: DrawnArm,
  leans = 0,
) {
  const held = turned(rest, arm.turn + leans),
    rotation = leans + GIVES * Math.tanh(arm.turn / GIVES);
  const { way, out } = arm.raised ? { way: 1, out: OUT } : RESTING[hold];
  const k = palm
      ? settled(arm.turn, SLIDE.front) * way
      : settled(Math.abs(arm.turn), SLIDE.profile),
    [x, y] = arm.raised
      ? turned([raised[0] * arm.scaleX, raised[1] * arm.scaleY], arm.rotation)
      : turned(paw, arm.turn + leans),
    /** How far a turn is short of an arm held out level. */
    short = (turn: number) =>
      palm ? Math.max(0, LEVEL - Math.max(0, turn)) : 0,
    stood = turned(
      [stands[0], stands[1] - (clears * short(arm.turn)) / LEVEL],
      -short(arm.rotation) * out,
    );
  return {
    x: held[0] + (x + stood[0] - held[0]) * k,
    y: held[1] + (y + stood[1] - held[1]) * k,
    rotation,
    over: palm && (arm.raised || (hold === "on-top" && k > 0)),
  };
}
