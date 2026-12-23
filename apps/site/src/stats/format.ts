// Numbers and days as the stats page writes them.

export const fmt = (n: number) => n.toLocaleString("en-US");

/** One decimal under 10 ("1.2", "9"), whole above ("26"). */
export const fmtRate = (n: number) =>
  n.toLocaleString("en-US", { maximumFractionDigits: n < 10 ? 1 : 0 });

/** "3 visitors", "1 visitor". */
export const count = (n: number, noun: string) =>
  `${fmt(n)} ${noun}${n === 1 ? "" : "s"}`;

/** "2026-12-01" → "Dec 1" (the day as written, no time zone shift). */
export function shortDay(
  day: string,
  extra: Intl.DateTimeFormatOptions = {},
): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
    ...extra,
  });
}
