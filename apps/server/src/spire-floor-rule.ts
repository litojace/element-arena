import type {
  Fighter,
  StatusKind,
} from "../../../packages/shared/src/index.js";

/** What a rule may ask of the room it is played in. */
export interface SpireRuleRoom {
  /** Give a fighter this share of its champion's full health, and fill it. */
  ownHealth(p: Fighter, share: number): void;
  status(p: Fighter, kind: StatusKind, seconds: number): void;
}

/**
 * What a floor set's rule may change (packages/shared/src/spire-floor-set.ts).
 * The room asks at these moments and nowhere else, so a new rule is a new
 * object given to `playFloorSet`, never a branch in the room.
 */
export interface SpireFloorRule {
  /** A raider stands ready on a floor (full health, blessings on). */
  raider?(p: Fighter, room: SpireRuleRoom): void;
  /** An Echo or a captain has stepped onto the court. */
  foe?(p: Fighter, room: SpireRuleRoom): void;
  /** Damage about to land, after the floor's numbers and the blessings. */
  damage?(hit: {
    target: Fighter;
    source: Fighter | undefined;
    amount: number;
  }): number;
  /** A raider's time between dashes and between skills, and ultimate charge gained (×). */
  dash?: number;
  cooldown?: number;
  ult?: number;
  /** Share of a raider's damage that comes back as health, on top of the blessings'. */
  leech?: number;
  /** How big an Echo's hit area is (×). The screens draw it to match. */
  foeSize?: number;
}
