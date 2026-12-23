// The four headline numbers, each with the line that puts it in context.
import { fmt, fmtRate } from "./format";
import { APP_STORE_PATH } from "./names";
import type { Day, Stats } from "./types";

/** The database lists this many pages at most (site_visit_stats). */
const PAGES_LISTED = 20;

export type Tile = { value: string; note: string };
export type Tiles = Record<"today" | "visitors" | "views" | "store", Tile>;

const sum = (days: Day[], k: "views" | "visitors") =>
  days.reduce((t, d) => t + d[k], 0);

/** The days since counting began: an average over the days before it would
 * read low. */
export const countedDays = (s: Stats): Day[] =>
  s.firstDay ? s.days.filter((d) => d.day >= s.firstDay!) : [];

export function tiles(s: Stats): Tiles {
  const counted = countedDays(s);
  const visitors = sum(counted, "visitors");
  const views = sum(counted, "views");
  const yesterday = counted.at(-2);
  const store = s.pages.find((p) => p.name === APP_STORE_PATH);
  // Missing from a full list, it may only be too far down to be listed.
  const unknown = !store && s.pages.length >= PAGES_LISTED;
  return {
    today: {
      value: fmt(s.days.at(-1)?.visitors ?? 0),
      note: yesterday ? `${fmt(yesterday.visitors)} yesterday` : "First day",
    },
    visitors: {
      value: fmt(visitors),
      note: `${s.days.length} days, ${fmtRate(visitors / Math.max(1, counted.length))} a day`,
    },
    views: {
      value: fmt(views),
      note: visitors
        ? `About ${fmtRate(views / visitors)} a visitor`
        : "None yet",
    },
    store: {
      value: unknown ? "–" : fmt(store?.views ?? 0),
      note: unknown ? "Too few to list" : "Taps and link opens",
    },
  };
}
