/**
 * The Spire's weekly challenge (owner's plan for 2.0, part C, 29 Dec 2026):
 * five floors of one zone, its captain last, under one strange rule. A new
 * one every Monday 00:00 Pacific. Normal is open to everyone; Hard, for
 * climbers past floor 30, asks more and gives a mark only.
 *
 * Which zone, floors and rule a week has comes from the calendar alone
 * (`spireWeekly`), so the server, the screens and the tests agree without
 * anything being saved or scheduled. What a rule does is data here
 * (`SPIRE_WEEKLY_RULES`); the server plays it (apps/server/src/spire-weekly.ts)
 * and the screens say it (apps/client/src/spire/weekly/words.ts).
 *
 * The prizes are also in the database's arena_spire_weekly_rewards and
 * _prizes: tests/integration/spire-weekly.test.ts holds the two together.
 */
import { pacificWeek, rotate } from "./pacific-week.js";
import { pacificDate } from "./raid-roster.js";
import {
  SPIRE_BUILT_ZONES,
  SPIRE_FLOORS,
  spireEliteFloor,
  spireZoneStart,
  spireZoneTop,
} from "./spire.js";
import type {
  SpireFloorSet,
  SpireSetClaim,
  SpireSetDifficulty,
  SpireSetReceipt,
} from "./spire-floor-set.js";

/** What a rule does to one side. Every number multiplies, unless it says so. */
export interface SpireWeeklySide {
  health?: number;
  /** Damage dealt. */
  power?: number;
}
export interface SpireWeeklyRuleDef {
  climbers: SpireWeeklySide & {
    /** Time between dashes. */
    dash?: number;
    /** Time between uses of a skill. */
    cooldown?: number;
    /** Ultimate charge gained. */
    ult?: number;
    /** Share of the damage dealt that comes back as health. */
    leech?: number;
  };
  echoes: SpireWeeklySide & {
    /** How big they are, and how easy to hit. */
    size?: number;
    /** They walk at a slow's pace, or a haste's, all floor long. */
    pace?: "slow" | "haste";
    /** Seconds of shield as they step in. */
    guard?: number;
  };
}
/**
 * Each rule gives something and takes something, so a week changes how you
 * play, not only how hard it is. Its words are the client's.
 */
export const SPIRE_WEEKLY_RULES = {
  /** A dash is nearly always ready, on half the health. */
  zoomies: { climbers: { dash: 0.1, health: 0.5 }, echoes: {} },
  /** Huge, slow Echoes that hit hard. */
  "big-friends": {
    climbers: {},
    echoes: { size: 1.5, pace: "slow", health: 1.5, power: 1.35 },
  },
  /** Ultimates all the time, against sturdier Echoes. */
  "ult-oclock": { climbers: { ult: 3 }, echoes: { health: 1.25 } },
  /** Everyone hits much harder. */
  "glass-day": { climbers: { power: 1.6 }, echoes: { power: 1.6 } },
  /** Hits heal, on less health. */
  "snack-attack": { climbers: { leech: 0.15, health: 0.6 }, echoes: {} },
  /** Skills twice as often, a little softer. */
  "button-mash": { climbers: { cooldown: 0.5, power: 0.75 }, echoes: {} },
  /** Echoes step in shielded; you hit harder once it pops. */
  "bubble-wrap": { climbers: { power: 1.3 }, echoes: { guard: 4 } },
  /** Fast Echoes that fall over quickly. */
  "rush-hour": { climbers: {}, echoes: { pace: "haste", health: 0.7 } },
} as const satisfies Record<string, SpireWeeklyRuleDef>;
export type SpireWeeklyRule = keyof typeof SPIRE_WEEKLY_RULES;
/**
 * The order they come in. Their number shares no factor with the zones', so
 * every rule meets every zone before a week repeats.
 */
export const SPIRE_WEEKLY_RULE_IDS = Object.keys(
  SPIRE_WEEKLY_RULES,
) as SpireWeeklyRule[];
/** A floor set's rule, when it is one of the week's (none: a climb, another set). */
export const spireWeeklyRule = (
  id: string | undefined,
): SpireWeeklyRuleDef | undefined =>
  id !== undefined && Object.hasOwn(SPIRE_WEEKLY_RULES, id)
    ? SPIRE_WEEKLY_RULES[id as SpireWeeklyRule]
    : undefined;

/** Floors in a week's challenge. */
export const SPIRE_WEEKLY_FLOORS = 5;
/** Hard opens to a climber whose highest floor is this one or above. */
export const SPIRE_WEEKLY_HARD_FROM = 30;

export interface SpireWeekly {
  /** Its Monday: what its clears are saved under. */
  week: string;
  /** The Monday it ends. */
  end: string;
  zone: number;
  rule: SpireWeeklyRule;
  /** The climb's floors it borrows, in order. */
  floors: number[];
}
/**
 * A zone's floors for one of its turns: half of its wave floors, the other
 * half the next time, then its captain.
 */
function weeklyFloors(zone: number, turn: number) {
  const waves: number[] = [];
  for (let f = spireZoneStart(zone); f <= spireZoneTop(zone); f++)
    if (SPIRE_FLOORS[f]?.kind === "wave") waves.push(f);
  const picked = waves
    .filter((_, i) => i % 2 === ((turn % 2) + 2) % 2)
    .slice(0, SPIRE_WEEKLY_FLOORS - 1);
  const captain = spireEliteFloor(zone);
  if (captain === undefined) throw new Error(`Zone ${zone} has no captain.`);
  return [...picked, captain];
}
/** The challenge of the week a Pacific day falls in (default: today's). */
export function spireWeekly(day = pacificDate()): SpireWeekly {
  const { week, end, index } = pacificWeek(day),
    zone = rotate(SPIRE_BUILT_ZONES, index);
  return {
    week,
    end,
    zone,
    rule: rotate(SPIRE_WEEKLY_RULE_IDS, index),
    floors: weeklyFloors(zone, Math.floor(index / SPIRE_BUILT_ZONES.length)),
  };
}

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
  4: { power: 0.72, armour: 1 },
  5: { power: 0.84, armour: 0.8 },
  6: { power: 0.84, armour: 0.75 },
  7: { power: 0.51, armour: 0.8 },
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
/** Hard against a party: three and four cover for each other too well. */
const HARD_PARTY_POWER = [1, 1.14, 1.24, 1.65] as const;
/** The week as the room plays it (`playFloorSet`). */
export function spireWeeklySet(
  { week, zone, rule, floors }: SpireWeekly,
  difficulty: SpireSetDifficulty,
): SpireFloorSet {
  const scales = [
    BASE_SCALE,
    ZONE_SCALE[zone] ?? EVEN,
    RULE_SCALE[rule] ?? EVEN,
    DIFFICULTY_SCALE[difficulty],
    (difficulty === "hard" && HARD_ZONE_SCALE[zone]) || EVEN,
  ];
  return {
    id: week,
    floors,
    rule,
    difficulty,
    extraWave: true,
    scale: {
      power: scales.reduce((n, s) => n * s.power, 1),
      armour: scales.reduce((n, s) => n * s.armour, 1),
    },
    ...(difficulty === "hard"
      ? { level: "hard" as const, partyPower: HARD_PARTY_POWER }
      : {}),
  };
}

// --------------------------------------------------------------- Prizes
/**
 * What a week pays, once an account whichever difficulty got there first:
 * by the place in the five floors.
 */
export const SPIRE_WEEKLY_REWARDS: readonly {
  place: number;
  coins: number;
  shards: number;
}[] = [
  { place: 2, coins: 30, shards: 0 },
  { place: 4, coins: 40, shards: 0 },
  { place: 5, coins: 80, shards: 15 },
];
/** What playing many weeks gives: weeks finished in all, never in a row. */
export interface SpireWeeklyPrize {
  weeks: number;
  kind: "title" | "avatar" | "pet-look";
  /** The title's name, or the item's id. */
  item: string;
  /** Its art is in the game: until then nobody sees or gets it. */
  drawn: boolean;
}
export const SPIRE_WEEKLY_PRIZES: readonly SpireWeeklyPrize[] = [
  { weeks: 4, kind: "title", item: "Rule Bender", drawn: true },
];
/** The next prize for someone who has finished this many weeks. */
export const nextWeeklyPrize = (weeks: number, prizes = SPIRE_WEEKLY_PRIZES) =>
  prizes
    .filter((p) => p.drawn && p.weeks > weeks)
    .sort((a, b) => a.weeks - b.weeks)[0];

/** An account's weekly challenge (GET /api/spire, `weekly`). */
export interface SpireWeeklyProgress {
  /** The database's week. */
  week: string;
  /** Places of this week's five floors cleared and paid. */
  places: number[];
  /** This week finished on Hard. */
  hard: boolean;
  /** Weeks finished, in all. */
  weeks: number;
  /** Weeks finished on Hard, in all: the mark. */
  hardWeeks: number;
}
/** One cleared floor, as the game server tells the database. */
export interface SpireWeeklyReceipt extends Omit<
  SpireSetReceipt,
  "setId" | "floor" | "players"
> {
  week: string;
  players: { accountId: string; character: string }[];
}
/** The database's answer: what the floor newly gave each player. */
export type SpireWeeklyClaim = Omit<SpireSetClaim, "playerId"> & {
  accountId: string;
};
