import { BATTLE_SHADOW_FLAT } from "../ground";

/**
 * The shadow under a fighter on a court: inside the ring round its feet and
 * its aura, on the same plane (owner, 22 Dec 2026, of three sizes shown).
 */

/** Half the standard champion's shadow (world pixels). */
export const SHADOW_HALF = 18;
/** How dark it is. */
export const SHADOW_ALPHA = 0.36;
/** How much narrower it is for each pixel its fighter is off the ground. */
const SHRINK = 0.15;

/**
 * Its size (world pixels) for a footprint `wide` times the standard one
 * (ground.ts), `jump` pixels off the ground.
 */
export function fighterShadow(wide: number, jump: number) {
  const w = (2 * SHADOW_HALF - jump * SHRINK) * wide;
  return { w, h: w * BATTLE_SHADOW_FLAT };
}
