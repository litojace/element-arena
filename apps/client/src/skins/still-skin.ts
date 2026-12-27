import { discHits, type Box } from "./face-guard";
import type { FxContext, FxParticle } from "./skin-fx";

/**
 * A skin's own effects held at one moment (Reduce motion everywhere, and
 * Low's still fighters): which moment, and how what the skin sheds (snow,
 * stars, embers) gets into the air first. Some skins, a Stage I Mythical
 * among them, show nothing else.
 */

/**
 * The moment held (ms of the effects' clock): a pulse is half open, and the
 * glint that sweeps across the head is gone, which held still would be a
 * white star stuck on the forehead (skin-fx.ts `detail`). No moment has the
 * scan line off the face, so a still fighter wears it on the chest (`held`).
 */
export const STILL_AT_MS = 600;

/** How long the effects run before that moment, in these steps. */
const RUN_UP_S = 0.8,
  STEP_S = 0.05;

/** Whether something shed at `rate` a second is shed in this `dt`. */
export type Chance = FxContext["chance"];
/**
 * A chance with no luck in it: `rate` a second come at an even beat. A still
 * is held for a whole fight, and by luck it could hold nothing: about one
 * Stage I knight's in 1,000 had no smoke.
 */
function evenChance(): Chance {
  const due = new Map<number, number>();
  return (rate, dt) => {
    const now = (due.get(rate) ?? 0.5) + rate * dt,
      sheds = now >= 1;
    due.set(rate, sheds ? now % 1 : now);
    return sheds;
  };
}

/** Runs `frame` through the steps before the moment held: emit there by the
 *  `chance` given, draw nothing, and move what was emitted on by `dt`
 *  seconds. */
export function runUp(
  frame: (now: number, dt: number, chance: Chance) => void,
) {
  const chance = evenChance();
  for (let left = Math.round(RUN_UP_S / STEP_S); left > 0; left--)
    frame(STILL_AT_MS - left * STEP_S * 1000, STEP_S, chance);
}

/**
 * What a skin has in the air at the moment held, kept off the fighter's
 * `face` (face-guard.ts `faceOf`): a spark that floats past an eye would rest
 * on it, so it goes behind the head. Clear means a spark's own width away: the
 * box stops at the lips.
 */
export function restOffFace<P extends FxParticle>(shed: P[], face?: Box): P[] {
  if (!face) return shed;
  return shed.map((p) => {
    const reach = 2 * p.size * Math.max(1, p.grow ?? 1) + Math.abs(p.sway ?? 0);
    return !p.behind && discHits(p.x, p.y, reach, face)
      ? { ...p, behind: true }
      : p;
  });
}
