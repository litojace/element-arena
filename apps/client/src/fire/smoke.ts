import { smoothstep } from "../animation/fade-curves";
import type { Fx } from "../fx-engine";
import { hash } from "../fx-kits";
import { clearOfFighters } from "../ultimate-fx/fighter-spots";
import type { Pt } from "../ultimate-fx/solids";

/** The colors of a fire's smoke. */
export const SMOKE = [0x4a4240, 0x5e5450];

/**
 * The smoke behind something that falls burning: a puff left every moment,
 * which hangs where it was left, swells and thins out. Each is as long as what
 * has been fallen since the one before, however fast that was, so they read as
 * one trail and never as beads.
 */
export interface SmokeTrail {
  /** Where it is, this many seconds after it began to fall. */
  at: (seconds: number) => Pt;
  /** Seconds since it began to fall, and that the whole fall takes. */
  since: number;
  falls: number;
  seed: number;
  /** Behind the fire, which is behind what falls. */
  depth: number;
}

/** Seconds from one puff to the next, on High and on Low; and that one hangs. */
const EVERY = 0.05,
  EVERY_LOW = 0.09;
export const HANGS = 0.28;
/** How wide a puff is as it is left and as it goes (its radius). Its cost goes
 * with this: the phone fills every one of them. */
const LEFT = 20,
  GROWN = 38;
/**
 * How far a puff reaches, up and down, of the way from the one before: a soft
 * one is seen for about a third of its size. And the least, of its own width.
 */
const REACH = 1.7,
  ROUND = 1.15;
/** How far it goes up as it hangs. */
const RISES = 16;
/** As dark as one is at its thickest. */
const THICK = 0.5;

export function smokeTrail(
  fx: Fx,
  { at, since, falls, seed, depth }: SmokeTrail,
) {
  const every = fx.lavish ? EVERY : EVERY_LOW,
    fighters = [...fx.fighters()],
    newest = Math.floor(Math.min(since, falls) / every + 1e-6);
  for (let n = newest; n >= 1; n--) {
    const left = n * every,
      age = Math.max(0, since - left) / HANGS;
    if (age >= 1) break;
    const from = at(left - every),
      to = at(left),
      size = LEFT + (GROWN - LEFT) * Math.sqrt(age),
      long = REACH * Math.hypot(to.x - from.x, to.y - from.y),
      // It rolls a little to one side, and up, as it hangs.
      x = (from.x + to.x) / 2 + (hash(seed + n) - 0.5) * 18 * (0.4 + age),
      y = (from.y + to.y) / 2 - RISES * age;
    fx.soft(
      x,
      y,
      size,
      SMOKE[n % SMOKE.length],
      THICK *
        smoothstep(0, 0.25, age) *
        (1 - smoothstep(0.25, 1, age)) *
        // Thin over a face, never over it.
        clearOfFighters(fighters, x, y),
      Math.max(ROUND, long / size),
      depth,
    );
  }
}
