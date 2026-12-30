/**
 * How hard the Spire's weekly challenge plays, and nothing else: every number
 * a new measurement changes is here. The goal: the human-like bot alone
 * finishes Normal 65 to 75 times in 100, and Hard 35 to 45, whatever the zone
 * and the rule. After a change to the Spire's Echoes, floors or blessings,
 * measure again (scripts/balance/spire-weekly.ts, SPIRE_WEEKLY_PICKS=person).
 */
import type { SpireFloorSet, SpireSetDifficulty } from "./spire-floor-set.js";
import type { SpireWeeklyRule } from "./spire-weekly.js";

type Scale = NonNullable<SpireFloorSet["scale"]>;
const EVEN: Scale = { power: 1, armour: 1 };
/** Sturdier, softer Echoes than the climb's: five floors fill 8 to 10 minutes. */
const BASE_SCALE: Scale = { power: 0.82, armour: 0.58 };
/**
 * What keeps every week about as hard as the next (`power`: Echoes' damage;
 * `armour`: how much of a climber's gets through, more is easier): the
 * zones' own floors differ, and so do the rules. Measured with
 * scripts/balance/spire-weekly.ts.
 */
const ZONE_SCALE: Partial<Record<number, Scale>> = {
  1: { power: 0.71, armour: 1 },
  2: { power: 0.78, armour: 1.15 },
  3: { power: 0.73, armour: 1 },
  4: { power: 0.74, armour: 1 },
  5: { power: 0.84, armour: 0.8 },
  6: { power: 0.84, armour: 0.75 },
  7: { power: 0.56, armour: 0.55 },
};
/** On Hard, what a zone's own floors ask on top of that: Echoes that play
 *  well are far harder on some floors than on others. */
const HARD_ZONE_SCALE: Partial<Record<number, Scale>> = {
  2: { power: 0.9, armour: 1.045 },
  4: { power: 0.96, armour: 1.015 },
  5: { power: 0.97, armour: 1.01 },
};
const RULE_SCALE: Partial<Record<SpireWeeklyRule, Scale>> = {
  zoomies: { power: 0.53, armour: 1 },
  "big-friends": { power: 0.76, armour: 1.1 },
  "ult-oclock": { power: 0.92, armour: 1 },
  "glass-day": { power: 0.68, armour: 0.75 },
  "snack-attack": { power: 1.16, armour: 1 },
  "button-mash": { power: 0.86, armour: 1 },
  "bubble-wrap": { power: 0.96, armour: 0.95 },
  "rush-hour": { power: 0.98, armour: 0.85 },
};
const DIFFICULTY_SCALE: Record<SpireSetDifficulty, Scale> = {
  normal: EVEN,
  hard: { power: 0.605, armour: 1 },
};
/** Hard's Echoes by the party's size: friends cover for each other. */
export const SPIRE_WEEKLY_HARD_PARTY = [1, 1.14, 1.24, 1.65] as const;
/** Everything that counts for one week's floors, together. */
export function weeklyScale(
  zone: number,
  rule: SpireWeeklyRule,
  difficulty: SpireSetDifficulty,
): Scale {
  const scales = [
    BASE_SCALE,
    ZONE_SCALE[zone] ?? EVEN,
    RULE_SCALE[rule] ?? EVEN,
    DIFFICULTY_SCALE[difficulty],
    (difficulty === "hard" && HARD_ZONE_SCALE[zone]) || EVEN,
  ];
  return {
    power: scales.reduce((n, s) => n * s.power, 1),
    armour: scales.reduce((n, s) => n * s.armour, 1),
  };
}
