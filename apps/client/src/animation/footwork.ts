/**
 * How a fighter's legs go when it doesn't walk the way it faces: in a fight it
 * watches its aim (battle/steady-facing.ts) and backs away from a foe or goes
 * round one. A step has a direction only in when the foot lifts: a walk swung
 * by one sine looks the same forwards and backwards, and slides. So a
 * back-step lifts each foot as it goes back and plants it as the body goes
 * over it. Drawing only.
 */

/** The walk points away from the face past this (cosine between the two), and
 * along with it past as much the other way; it goes sideways in between. */
export const AWAY = 0.3;
/** How long one way of stepping takes to become another (s). */
const TURNS_INTO = 0.1;
/** How far a leg swings (radians), and how high its foot lifts (rig units).
 * Legs this short show a step by the lift: more than in a run, whose bounce
 * says the rest. A heavy one's feet stay lower. */
const LIGHT_STEP = { swing: 0.36, lifts: 5, rise: 2.2 };
const HEAVY_STEP = { swing: 0.24, lifts: 3.4, rise: 1.3 };
/** How far the body leans to the foe as it backs away (radians). */
const GUARDED = 0.16;
/** Seen from the front or back a leg can't swing along the walk: it splays a
 * little, and the lift says the rest. */
const SPLAY = 0.4;

const TAU = Math.PI * 2;

export interface Going {
  /** The way it faces, and the way it goes (undefined: as it faces). */
  angle: number;
  moveAngle?: number;
  /** On its feet and walking, in an attack's pose or not. */
  walks: boolean;
  /** Steps a second. */
  pace: number;
  heavy: boolean;
  /** Drawn from its side. */
  lateral: boolean;
}

/** What the pose takes from its feet. `share`: how much of the legs is theirs. */
export interface Feet {
  share: number;
  legL: { turn: number; lift: number };
  legR: { turn: number; lift: number };
  /** The arms' swing against the legs, -1 to 1. */
  arms: number;
  rise: number;
  /** How far the body leans the way it faces (radians), instead of its run's
   * lean by `share`. */
  lean: number;
}

/** `now` a step nearer to `goal`, at a steady pace. */
const near = (now: number, goal: number, step: number) =>
  now < goal ? Math.min(goal, now + step) : Math.max(goal, now - step);

export class Footwork {
  private back = 0;
  private side = 0;
  private phase = 0;

  /** One frame of `dt` seconds. */
  step(dt: number, going: Going): Feet | undefined {
    const { angle, moveAngle, walks, pace, heavy, lateral } = going,
      along =
        walks && moveAngle !== undefined ? Math.cos(moveAngle - angle) : 1,
      by = dt / TURNS_INTO;
    this.back = near(this.back, along < -AWAY ? 1 : 0, by);
    this.side = near(this.side, Math.abs(along) <= AWAY ? 1 : 0, by);
    const share = Math.min(1, this.back + this.side);
    if (!share) {
      this.phase = 0;
      return undefined;
    }
    this.phase = (this.phase + dt * pace * TAU) % TAU;
    const [sin, cos] = [Math.sin(this.phase), Math.cos(this.phase)],
      back = this.back / (this.back + this.side),
      // Sideways the feet close and open: they lift, and hardly swing.
      { swing, lifts, rise } = heavy ? HEAVY_STEP : LIGHT_STEP,
      turn = sin * swing * (lateral ? back : SPLAY);
    return {
      share,
      legL: { turn: -turn, lift: Math.max(0, -cos) * lifts },
      legR: { turn, lift: Math.max(0, cos) * lifts },
      arms: sin,
      rise: Math.abs(cos) * rise,
      lean: GUARDED * back,
    };
  }
}
