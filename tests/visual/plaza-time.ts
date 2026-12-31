import type { Page } from "@playwright/test";

/** A moment with no Orb Shower near: the last ended six minutes ago, and the
 *  next is eight away. */
export const NO_SHOWER = "2026-12-04T19:07:00Z";

/**
 * Start the page's date at `time`, and run on from there. An Orb Shower takes
 * one minute in every fifteen on the real clock (ORB_SHOWER: :00, :15, :30,
 * :45 UTC), so what a test of the Plaza sees would depend on when it runs:
 * the play of the day's wall gave way to one (CI, 4 Dec, 19:00 UTC), and the
 * south gate's name faded under its banner (27 Dec). Call it before the page
 * opens.
 *
 * Only the date: Playwright's clock also takes over the timers and the
 * frames, which on CI's slow renderer then ran several times slower than real
 * time (4 Dec).
 */
export const startDateAt = (page: Page, time: string) =>
  page.addInitScript((at) => {
    const Real = Date,
      shift = at - Real.now();
    class Shifted extends Real {
      constructor(...args: unknown[]) {
        if (args.length) super(...(args as [string]));
        else super(Real.now() + shift);
      }
      static now() {
        return Real.now() + shift;
      }
    }
    (globalThis as { Date: DateConstructor }).Date =
      Shifted as unknown as DateConstructor;
  }, Date.parse(time));
