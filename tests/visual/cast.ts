/**
 * The suite draws the champions and raid bosses the game draws
 * (champion-redesign/in-use.ts, boss-redesign/in-use.ts).
 * VISUAL_CAST=classic runs it on version 1's instead, to try bringing one back:
 * - pages that load the game switch by themselves (harness/redesign.ts);
 * - a spec with a page of its own calls `showAskedCast(page)` after `goto`;
 * - drawings a spec makes in Node switch with the config
 *   (playwright.config.ts).
 * Whatever is missed fails: in such a run a page that draws one which
 * was not switched throws (cast-guard.ts), and visual-cast.spec.ts fails when
 * Node was not switched. On 23 Dec 2026 142 tests had passed "on 2.0" while
 * they drew version 1's champions.
 */
import type { Page } from "@playwright/test";
import { VISUAL_CAST } from "./cast-guard";

/** Whether the run asks for version 1's champions and bosses. */
export const CLASSIC = VISUAL_CAST === "classic";

/** Switch a page that doesn't load the game, before it draws anything. */
export async function showAskedCast(page: Page) {
  if (VISUAL_CAST)
    await page.evaluate(() => import("/redesign.ts" as string).then(() => {}));
}

/** Version 1's champions and bosses in any run, for a spec about their own drawings. */
export async function showVersionOne(page: Page) {
  await page.evaluate(() => {
    (window as { __redesign?: null }).__redesign = null;
    return import("/redesign.ts" as string).then(() => {});
  });
}
