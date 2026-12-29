/**
 * The game's week: Monday 00:00 to Sunday midnight, Pacific time. It is
 * counted in calendar days, never in hours: the two weeks a year the clocks
 * change are 167 and 169 hours long.
 */
const DAY_MS = 86_400_000;
/** The Monday weeks are counted from. */
const FIRST_MONDAY = "2026-01-05";

const noon = (day: string) => new Date(`${day}T12:00:00Z`);
const dayOf = (d: Date) => d.toISOString().slice(0, 10);

/** The day `days` after a calendar day (both "YYYY-MM-DD"). */
export function addDays(day: string, days: number) {
  const d = noon(day);
  d.setUTCDate(d.getUTCDate() + days);
  return dayOf(d);
}
export interface PacificWeek {
  /** Its Monday: what a week is saved under. */
  week: string;
  /** The Monday after it. */
  end: string;
  /** Weeks since the first one (negative before it). */
  index: number;
}
/** The week a Pacific day (raid-roster.ts, `pacificDate`) falls in. */
export function pacificWeek(day: string): PacificWeek {
  const sinceMonday = (noon(day).getUTCDay() + 6) % 7,
    week = addDays(day, -sinceMonday);
  return {
    week,
    end: addDays(week, 7),
    index: Math.round(
      (noon(week).getTime() - noon(FIRST_MONDAY).getTime()) / (7 * DAY_MS),
    ),
  };
}
/** An endless rotation's pick for a week, before the first one too. */
export const rotate = <T>(list: readonly T[], index: number): T =>
  list[((index % list.length) + list.length) % list.length];
