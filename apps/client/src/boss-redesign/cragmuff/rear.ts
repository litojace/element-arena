// Up on the hind legs: the body turned nose up about its hind hips.
import { add, vec, type Pt, type Vec, type View } from "../kit/view";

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

/** A view of the body as it has reared: a point or direction of it, turned first. */
export const rearedView = (V: View, hindHip: Vec): View => {
  const { at, turn } = rearing(hindHip);
  return { ...V, at: (p) => V.at(at(p)), turn: (n) => V.turn(turn(n)) };
};

/** Seen from ahead, the tucked forelegs are in front of the chest, held this much higher. */
const RAISED = 20;
export const foreInFront = (view: number) => view === 0;
/** How a tucked foreleg is laid from its hip: how far it turns, how short it looks. */
const SHORT = 0.86;
export interface Foreleg {
  hip: Pt;
  turn: number;
  short: number;
}
/** A foreleg held up, reaching forward: across the screen from the side, at us from ahead. */
export function forelegUp(V: View, hip: Vec, hindHip: Vec): Foreleg {
  const { x, y } = V.at(rearing(hindHip).at(hip));
  return {
    hip: { x, y: y - (foreInFront(V.index) ? RAISED : 0) },
    turn: -Math.sin(V.yaw) * 1.05,
    short: SHORT,
  };
}
/** The hoof at the end of one, its leg this long. */
export const hoofOf = ({ hip, turn, short }: Foreleg, long: number): Pt => ({
  x: hip.x - Math.sin(turn) * long * short,
  y: hip.y + Math.cos(turn) * long * short,
});
