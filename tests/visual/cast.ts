/**
 * DEMO ONLY. VISUAL_CAST=polished runs the suite on the 2.0 champions:
 * - pages that load the game switch by themselves (harness/redesign.ts);
 * - a spec with a page of its own calls `showAskedCast(page)` after `goto`;
 * - drawings a spec makes in Node switch with the config
 *   (playwright.config.ts).
 * Whatever is missed fails: in such a run a page that draws a champion which
 * was not switched throws (cast-guard.ts), and visual-cast.spec.ts fails when
 * Node was not switched. On 23 Dec 2026 142 tests had passed "on 2.0" while
 * they drew today's champions.
 */
import type { Page } from "@playwright/test";
import { VISUAL_CAST } from "./cast-guard";

export { VISUAL_CAST };

/** Switch a page that doesn't load the game, before it draws anything. */
export async function showAskedCast(page: Page) {
  if (VISUAL_CAST)
    await page.evaluate(() => import("/redesign.ts" as string).then(() => {}));
}
