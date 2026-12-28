// Its arms: where each claw is held in a pose, and the two joints between it
// and the shoulder. The halves keep their length; what is too far is not
// reached.
import { add, unit, vec, type Vec } from "../kit/view";
import { FORE, SHOULDER, UPPER, onSide, type Side } from "./shape";

/** How a claw is held, all on its left: the other side is its mirror. */
export interface Held {
  wrist: Vec;
  /** Which way the claw leans out from upright, and how wide it gapes. */
  lean: number;
  gape: number;
}
export interface Hold {
  R: Held;
  L: Held;
}
const held = (
  x: number,
  y: number,
  z: number,
  lean: number,
  gape: number,
): Held => ({ wrist: vec(x, y, z), lean, gape });
export const HOLDS = {
  /** The big claw rests by the water; the spade is up by its tower. */
  rest: { R: held(124, 36, 26, 0.35, 0.6), L: held(122, 62, 28, 0.02, 0) },
  /** Claws up: beware. */
  threat: {
    R: held(116, 112, 30, 0.12, 1.5),
    L: held(114, 110, 30, 0.12, 1.5),
  },
  /** Thrown wide, about to come down on the water. */
  beat: { R: held(120, 88, 38, 0.45, 1.1), L: held(118, 88, 38, 0.3, 1.1) },
  /** Hanging on the sand. */
  limp: { R: held(122, 18, 48, 1.05, 0.8), L: held(120, 34, 46, 0.7, 0.4) },
  /** Beaten: one claw flat, the other waves its white flag. */
  beaten: { R: held(114, 16, 84, 1.1, 0.8), L: held(114, 66, 72, 0, 0) },
} satisfies Record<string, Hold>;
export type HoldName = keyof typeof HOLDS;

const mixed = (a: number, b: number, t: number) => a + (b - a) * t;
export const between = (a: Held, b: Held, t: number): Held => ({
  wrist: add(
    a.wrist,
    vec(b.wrist.x - a.wrist.x, b.wrist.y - a.wrist.y, b.wrist.z - a.wrist.z),
    t,
  ),
  lean: mixed(a.lean, b.lean, t),
  gape: mixed(a.gape, b.gape, t),
});

/** Which way an elbow goes out: to the side, and a little up. */
const OUTWARD = vec(1, 0.35, -0.3);
const MOST = (UPPER + FORE) * 0.985;
export interface Joints {
  shoulder: Vec;
  elbow: Vec;
  wrist: Vec;
}
export function jointsOf(side: Side, wanted: Vec): Joints {
  const way = add(wanted, SHOULDER, -1),
    far = Math.hypot(way.x, way.y, way.z),
    long = Math.max(UPPER - FORE + 6, Math.min(MOST, far)),
    ahead = unit(way),
    along = (UPPER ** 2 - FORE ** 2 + long ** 2) / (2 * long),
    off = Math.sqrt(Math.max(0, UPPER ** 2 - along ** 2)),
    k = OUTWARD.x * ahead.x + OUTWARD.y * ahead.y + OUTWARD.z * ahead.z,
    bend = unit(add(OUTWARD, ahead, -k)),
    elbow = add(add(SHOULDER, ahead, along), bend, off),
    wrist = add(SHOULDER, ahead, long);
  return {
    shoulder: onSide(SHOULDER, side),
    elbow: onSide(elbow, side),
    wrist: onSide(wrist, side),
  };
}
