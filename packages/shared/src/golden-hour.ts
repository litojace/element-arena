/**
 * Golden Hour (owner, 1 Dec 2026; docs/mythic-shards.md, "Golden Hour"):
 * Friday, Saturday and Sunday evenings, 6 to 9 PM Pacific, matches against
 * people pay twice the coins and Void Shards. Few people play yet, so a
 * fixed time gathers them: a match then finds players, not bots.
 *
 * The database decides what a match pays (arena_golden_hour, kept equal to
 * this by tests/integration/mythic-shards.test.ts); the Lobby shows it.
 */
export const GOLDEN_HOUR = {
  timeZone: "America/Los_Angeles",
  /** Days of the week (0 Sunday … 6 Saturday), Pacific. */
  days: [5, 6, 0] as readonly number[],
  /** From this hour to that one (24-hour clock, Pacific). */
  start: 18,
  end: 21,
  /** What a match against people pays, times this. */
  coins: 2,
  shards: 2,
  /** Golden Hour's own daily shard cap (on top of the usual 15). */
  shardsPerDay: 30,
  /** The Lobby shows it from this many hours before it starts. */
  soonHours: 3,
} as const;

const parts = new Intl.DateTimeFormat("en-US", {
  timeZone: GOLDEN_HOUR.timeZone,
  weekday: "short",
  hour: "numeric",
  hourCycle: "h23",
});
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Whether Golden Hour is on at this moment (ms). */
export function goldenHourOn(at: number) {
  let day = 0,
    hour = 0;
  for (const p of parts.formatToParts(new Date(at))) {
    if (p.type === "weekday") day = DAYS.indexOf(p.value);
    else if (p.type === "hour") hour = Number(p.value) % 24;
  }
  return (
    GOLDEN_HOUR.days.includes(day) &&
    hour >= GOLDEN_HOUR.start &&
    hour < GOLDEN_HOUR.end
  );
}

const HOUR = 3_600_000;
/**
 * Golden Hour now: on or not, when it ends (if on) and when the next one
 * starts (if off). Pacific hours start on the hour in UTC too, so it steps
 * from one hour to the next (at most a week ahead).
 */
export function goldenHour(at: number) {
  const on = goldenHourOn(at);
  let t = Math.floor(at / HOUR) * HOUR + HOUR;
  for (let i = 0; i < 24 * 8 && goldenHourOn(t) === on; i++) t += HOUR;
  return on ? { on, endsAt: t, nextAt: null } : { on, endsAt: null, nextAt: t };
}
