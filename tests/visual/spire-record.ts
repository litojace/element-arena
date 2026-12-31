import type { Page } from "@playwright/test";

/** An account's saved climbs: every floor up to `highestFloor` cleared. */
export const climbed = (highestFloor: number) => ({
  season: 0,
  highestFloor,
  checkpoint: 1,
  attempts: 4,
  claimed: Array.from({ length: highestFloor }, (_, i) => i + 1),
  clears: { grumblecrag: 2 },
});
/** Call before the page opens: without a record no next prize is told. */
export const withRecord = (page: Page, highestFloor: number) =>
  page.addInitScript(
    (spire) => ((window as any).__spire = spire),
    climbed(highestFloor),
  );
