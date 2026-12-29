/** One measured climb: a line of the files spire-climb.ts writes. */
import type { CharacterId } from "../../packages/shared/src/index.ts";

export interface Climb {
  /** The bots that climbed. */
  level: string;
  zone: number;
  size: number;
  seed: number;
  /** The floor the climb started on. */
  from: number;
  team: CharacterId[];
  /** The highest floor cleared (0: none). */
  best: number;
  /** The floor it ended on. */
  ended: number;
  won: boolean;
  /** Lost to the floor's clock, not to the whole party going down. */
  timeUp: boolean;
  /** Which floor its second try started over (none: unused, or measured before there was one). */
  secondTry?: number;
  /** The boss's health left (0 to 1) each time the party fell to it. */
  bossLeft?: number[];
  /** Seconds of play. */
  seconds: number;
  /** Each climber's cards at the end. */
  blessings: Record<string, Partial<Record<string, number>>>;
  /** Seconds this climb took to measure. */
  cpu: number;
}

/** What makes two measured climbs the same one. */
export const climbKey = (
  c: Pick<Climb, "level" | "zone" | "size" | "seed" | "from">,
) => [c.level, c.zone, c.size, c.seed, c.from].join(":");
