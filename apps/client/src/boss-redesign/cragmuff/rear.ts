// Up on the hind legs: the body turned nose up about its hind hips.
import { add, vec, type Vec } from "../kit/view";

/** How far it turns, drawn into the rearing body's own piece (radians). */
export const REAR = 0.6;

export interface Tilt {
  /** A point of the body, and a direction on it, once it has reared. */
  at(p: Vec): Vec;
  turn(v: Vec): Vec;
}
export function rearing(hindHip: Vec): Tilt {
  const pivot = vec(0, hindHip.y, hindHip.z);
  const turn = (v: Vec) =>
    vec(
      v.x,
      v.y * Math.cos(REAR) + v.z * Math.sin(REAR),
      v.z * Math.cos(REAR) - v.y * Math.sin(REAR),
    );
  return { turn, at: (p) => add(pivot, turn(add(p, pivot, -1))) };
}
