import { z } from "zod";
import { GOLDEN_HOUR, goldenHour } from "./golden-hour.js";
import { CUP_FRAME } from "./journey.js";

/**
 * The Weekend Cup (owner, 4 Dec 2026; docs/weekend-cup.md): a points table
 * over one weekend's three Golden Hours (Friday, Saturday and Sunday, 6 to
 * 9 PM Pacific). Few people play yet, so not a bracket: every match against
 * people in Golden Hour scores, and the table pays when Sunday's Golden
 * Hour ends.
 *
 * The database scores and pays (arena_cup_rule, kept equal to this by
 * tests/integration/weekend-cup.test.ts); Ranks → Cup shows it.
 */
export const WEEKEND_CUP = {
  /** Points for a match against people in Golden Hour. */
  win: 3,
  loss: 1,
  /** Matches against one player that count, each weekend. */
  pairCap: 3,
  /** Matches that count, each weekend. */
  maxMatches: 15,
  /** Matches that count before the table pays you. */
  minMatches: 3,
  /** The player level a match counts from (Ranks opens at 6). */
  level: 6,
  /**
   * Coins by place (1st, 2nd, 3rd), then everyone else who qualified
   * (owner, 4 Dec 2026: 1st was 300, less than the Golden Hour matches that
   * earn it already pay; docs/weekend-cup.md section 4).
   */
  coins: [600, 400, 250] as readonly number[],
  coinsRest: 75,
  /** Void Shards by place, for your most-played fighter in the Cup. */
  shards: [30, 20, 15] as readonly number[],
  /** The winner's title (Epic: a small field, a weekend's play). */
  title: "Weekend Champion",
  /** The winner's frame (Legendary, never sold): given once. */
  frame: CUP_FRAME.id,
  /** Places the table shows. */
  shown: 10,
} as const;

const PACIFIC = new Intl.DateTimeFormat("en-CA", {
  timeZone: GOLDEN_HOUR.timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  weekday: "short",
});
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY = 86_400_000;
const HOUR = 3_600_000;

/** The Pacific date (YYYY-MM-DD) and weekday (0 Sunday) of a moment. */
function pacific(at: number) {
  let y = "",
    m = "",
    d = "",
    w = 0;
  for (const p of PACIFIC.formatToParts(new Date(at))) {
    if (p.type === "year") y = p.value;
    else if (p.type === "month") m = p.value;
    else if (p.type === "day") d = p.value;
    else if (p.type === "weekday") w = DAYS.indexOf(p.value);
  }
  return { date: `${y}-${m}-${d}`, weekday: w };
}
/** A calendar date moved by whole days. */
const shift = (date: string, days: number) =>
  new Date(Date.parse(`${date}T12:00:00Z`) + days * DAY)
    .toISOString()
    .slice(0, 10);

/**
 * The weekend a moment belongs to, named by its Friday (Pacific): Friday to
 * Sunday is that weekend, Monday to Thursday the one coming.
 */
export function cupWeek(at: number) {
  const { date, weekday } = pacific(at);
  // Fri 0, Sat 1, Sun 2 days after Friday; Mon … Thu count to the next Friday.
  const since = (weekday + 2) % 7;
  return since <= 2 ? shift(date, -since) : shift(date, 7 - since);
}

/**
 * The Cup now: its weekend, whether a Golden Hour is on, when the next one
 * starts, and when the weekend's last one ends (the table pays then).
 */
export function weekendCup(at: number) {
  const week = cupWeek(at);
  const g = goldenHour(at);
  // Sunday's Golden Hour: the next one after Sunday 20:00 UTC (noon or
  // 1 PM Pacific), and three hours on.
  const sundayStart = goldenHour(
    Date.parse(`${shift(week, 2)}T20:00:00Z`),
  ).nextAt!;
  const endsAt = sundayStart + (GOLDEN_HOUR.end - GOLDEN_HOUR.start) * HOUR;
  return {
    week,
    on: g.on,
    /** The next Golden Hour's start, while none is on. */
    nextAt: g.nextAt,
    /** Golden Hour's end, while one is on. */
    hourEndsAt: g.endsAt,
    endsAt,
    ended: at >= endsAt,
  };
}

/** What a place pays (1-based), for a player who qualified. */
export function cupPrize(place: number) {
  return {
    coins: WEEKEND_CUP.coins[place - 1] ?? WEEKEND_CUP.coinsRest,
    shards: WEEKEND_CUP.shards[place - 1] ?? 0,
    title: place === 1 ? WEEKEND_CUP.title : null,
    frame: place === 1 ? WEEKEND_CUP.frame : null,
  };
}

/** One row of the Cup's table (arena_weekend_cup). Names, no account ids. */
export const cupRowSchema = z.object({
  /** Null until 3 matches count (listed after the placed). */
  place: z.number().nullable(),
  name: z.string(),
  avatar: z.string().nullable().optional(),
  points: z.number(),
  wins: z.number(),
  matches: z.number(),
  me: z.boolean().optional(),
});
export type CupRow = z.infer<typeof cupRowSchema>;
/** The Cup's table, your line and the weekend before (arena_weekend_cup). */
export const weekendCupSchema = z.object({
  week: z.string(),
  rows: z.array(cupRowSchema),
  me: z
    .object({
      place: z.number().nullable(),
      points: z.number(),
      wins: z.number(),
      matches: z.number(),
    })
    .nullable(),
  last: z
    .object({
      week: z.string(),
      winner: z.string().nullable(),
      mine: z
        .object({ place: z.number(), coins: z.number(), shards: z.number() })
        .nullable(),
    })
    .nullable(),
});
export type WeekendCupBoard = z.infer<typeof weekendCupSchema>;
