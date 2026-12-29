import type { Fighter } from "../../../packages/shared/src/index.js";

/**
 * What a floor set's rule may change (packages/shared/src/spire-floor-set.ts).
 * The room asks at these moments and nowhere else, so a new rule is a new
 * object given to `playFloorSet`, never a branch in the room.
 */
export interface SpireFloorRule {
  /** A raider stands ready on a floor (full health, blessings on). */
  raider?(p: Fighter): void;
  /** An Echo or a captain has stepped onto the court. */
  foe?(p: Fighter): void;
  /** Damage about to land, after the floor's numbers and the blessings. */
  damage?(hit: {
    target: Fighter;
    source: Fighter | undefined;
    amount: number;
  }): number;
}
