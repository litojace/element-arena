import type { Page } from "@playwright/test";

/*
 * Golden Hour follows the real clock (packages/shared/src/golden-hour.ts:
 * Friday to Sunday, 6 to 9 PM Pacific), and the Lobby shows its sticker
 * over PLAY from three hours before (lobby-screen.ts showGolden). In a
 * party the sticker takes a band of its own, which moves the stage: a spec
 * that measures the Lobby fixes the clock first, or it checks a different
 * layout on a weekend evening (main's full run went red that way, 11 Dec
 * 2026: a Friday, from 3 PM Pacific).
 */
export const GOLDEN_CLOCK = {
  /** Tuesday noon Pacific: no sticker. */
  off: "2026-12-08T12:00:00-08:00",
  /** Friday 4:30 PM Pacific: "Golden Hour in 1:30". */
  soon: "2026-12-04T16:30:00-08:00",
  /** Friday 7:10 PM Pacific: on, 1:50 left. */
  on: "2026-12-04T19:10:00-08:00",
} as const;
export type GoldenClock = keyof typeof GOLDEN_CLOCK;

/**
 * Fix the page's clock at one of those moments, before the page opens.
 * Dates stand still; timers and frames run as usual.
 */
export const setGoldenClock = (page: Page, when: GoldenClock) =>
  page.clock.setFixedTime(new Date(GOLDEN_CLOCK[when]));
