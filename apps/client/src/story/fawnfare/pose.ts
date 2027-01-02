// One pose of Fawnfare: how far each joint turns, lifts or swells, and the
// pose every move starts from. poses.ts makes poses, placement.ts shows them.
import type { Expression } from "./face";
import { STANDS, type LegName, type LegPose } from "./legs";

/** A pose: every joint's move at one moment. Angles in radians. */
export interface Pose {
  /** The face's parts, and the eyes on their own (a blink swaps only them). */
  expression: Expression;
  eyes: Expression;
  /** The whole creature off the ground (a hop), and forward. */
  root: { f: number; h: number };
  /**
   * The body: forward, up, its nose up (`pitch`), over to a side of the
   * picture (`side`, `roll`: front and back views), and its breath (sx, sy).
   */
  body: {
    f: number;
    h: number;
    pitch: number;
    side: number;
    roll: number;
    sx: number;
    sy: number;
  };
  /** The neck turned forward and down (+) or back, and drawn out (1: not). */
  neck: { turn: number; long: number };
  /** Its throat swelling with a note, 0 to 1. */
  throat: { full: number };
  /**
   * The head on the neck: its own turn (side view: + its nose up; else + to
   * the picture's right), and a move in the picture. `look`: how far it has
   * turned round on its neck, in quarter turns (head-turn.ts).
   */
  head: { dx: number; dy: number; rot: number; look: number };
  /** Its ears over the expression's: lifted (+) or eased down (−). */
  ears: { left: number; right: number };
  /** The fork's own bob on the head, and the tail's swing. */
  fork: number;
  tail: number;
  legs: Record<LegName, LegPose>;
}

export const deg = (d: number) => (d * Math.PI) / 180;
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const smooth = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};
/** A pose at rest: standing, every joint as drawn. */
export function standing(expression: Expression): Pose {
  return {
    expression,
    eyes: expression,
    root: { f: 0, h: 0 },
    body: { f: 0, h: 0, pitch: 0, side: 0, roll: 0, sx: 1, sy: 1 },
    neck: { turn: 0, long: 1 },
    throat: { full: 0 },
    head: { dx: 0, dy: 0, rot: 0, look: 0 },
    ears: { left: 0, right: 0 },
    fork: 0,
    tail: 0,
    // The far pair a little off the near one: four legs to see, never two.
    legs: {
      hindL: { ...STANDS },
      hindR: { ...STANDS, f: 7 },
      foreL: { ...STANDS },
      foreR: { ...STANDS, f: -6 },
    },
  };
}
