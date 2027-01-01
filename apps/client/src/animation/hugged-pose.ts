import { PROPORTIONS, proportioned } from "../art/creature-scale";
import { HUG } from "../champion-redesign/plush/raised-arm";
import { unframed } from "../champion-redesign/frame";
import { RAISED_AT } from "../champion-redesign/rig-limbs";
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
  /** From there to where it stands on the open palm of an arm held out level. */
  stands: Point;
  /** The palm faces us, and it stands in front of that; else behind the paw. */
  palm: boolean;
}

/** The paw that hugs: from the front the one that strikes less, else the near. */
export const huggingArm = (dir: Facing) =>
  dir === "up" ? undefined : dir === "down" ? "armL" : "armR";

/** `joint`: the arm's, in the finished picture. */
export function huggedGrip(
  dir: Exclude<Facing, "up">,
  joint: Point,
  lift: number,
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
    stands: [
      lies.inward * s * (dir === "right" ? -1 : 1),
      -(lies.up + (view === "down" ? lift : 0)) * s,
    ],
    palm: dir === "down",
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
/** By this turn (radians) it has gone from between the paws onto the palm. */
const ON_PALM = 0.85;

/** An arm held out level from the front (radians), and how much of what it
 *  misses of that the thing stands out to the side: clear of a wide cheek. */
const LEVEL = (HUG.down.seat.turn * Math.PI) / 180,
  OUT = 0.6;

const turned = ([x, y]: Point, by: number): Point => {
  const cos = Math.cos(by),
    sin = Math.sin(by);
  return [x * cos - y * sin, x * sin + y * cos];
};
/** How far along it is from the resting paw onto the raised one's palm, eased. */
function settled(raise: number) {
  const k = Math.min(
    1,
    Math.max(0, (raise - RAISED_AT) / (ON_PALM - RAISED_AT)),
  );
  return k * k * (3 - 2 * k);
}

/**
 * Where its `at` goes from the arm's joint (art units), its turn, and whether
 * it is over its arm. `leans`: how far the body carries the arm round with it.
 */
export function huggedPose(
  { rest, raised, stands, palm }: HuggedGrip,
  arm: DrawnArm,
  leans = 0,
) {
  const held = turned(rest, arm.turn + leans),
    rotation = leans + GIVES * Math.tanh(arm.turn / GIVES);
  if (!arm.raised) return { x: held[0], y: held[1], rotation, over: false };
  const k = settled(Math.abs(arm.turn)),
    [x, y] = turned(
      [raised[0] * arm.scaleX, raised[1] * arm.scaleY],
      arm.rotation,
    ),
    stood = turned(stands, palm ? Math.min(0, arm.rotation - LEVEL) * OUT : 0);
  return {
    x: held[0] + (x + stood[0] - held[0]) * k,
    y: held[1] + (y + stood[1] - held[1]) * k,
    rotation,
    over: palm,
  };
}
