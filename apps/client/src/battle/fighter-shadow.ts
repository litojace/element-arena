import { WORLD_ART } from "../../../../packages/shared/src/world-art";

/**
 * The shadow under a fighter on a court: inside the ring round its feet and
 * its aura, on the same plane. On 22 Dec 2026 the owner asked why it was
 * flatter and wider than both, and chose this one of three sizes shown. The
 * Plaza and the signature scenes keep BATTLE_GROUND_FLAT (ground.ts), as
 * does a pet's shadow in a fight, which pet-follow.ts makes 1.6 times as
 * deep: near this plane already.
 */

/**
 * Height over width of a fighter's shadow, equipped aura and moss in a
 * fight: the court's plane, as every ring on it.
 */
export const BATTLE_SHADOW_FLAT = WORLD_ART.groundY;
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
