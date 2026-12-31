// What the database answers (site_visit_stats, migration 20261201090000).

/** Counts for one page or one source, over the whole period. */
export type Row = { name: string; views: number; visitors: number };
export type Day = { day: string; views: number; visitors: number };
export type Stats = {
  today: string;
  from: string;
  /** The first day ever counted; null before the first visit. */
  firstDay: string | null;
  days: Day[];
  pages: Row[];
  sources: Row[];
};
