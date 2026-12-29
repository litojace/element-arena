/** One measured weekly challenge: a line of what spire-weekly.ts prints. */
import type { CharacterId } from "../../packages/shared/src/index.ts";
import type { SpireSetDifficulty } from "../../packages/shared/src/spire-floor-set.ts";
import type { SpireWeeklyRule } from "../../packages/shared/src/spire-weekly.ts";

export interface WeeklyClimb {
  /** The bots that climbed. */
  level: string;
  difficulty: SpireSetDifficulty;
  /** The week, counted from 5 Jan 2026. */
  index: number;
  zone: number;
  rule: SpireWeeklyRule;
  size: number;
  seed: number;
  team: CharacterId[];
  /** Floors cleared of its five. */
  cleared: number;
  won: boolean;
  /** Lost to a floor's clock, not to the whole party going down. */
  timeUp: boolean;
  /** Which of the five the second try started over (none: unused). */
  secondTry?: number;
  /** Seconds of play. */
  seconds: number;
  /** Seconds in all: countdowns, stairs and cards taken at once included. */
  whole: number;
}
