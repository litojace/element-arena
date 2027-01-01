/** The screenshots show what the store build shows: no story while it is off. */
import type { BrowserContext, Page } from "@playwright/test";
import { STORY_MODE_ON } from "../../apps/client/src/story/story-flag";

/** story-flag.ts as the store build has it: every name it exports, and no story. */
export const STORY_OFF = [
  "export const STORY_MODE_ON = false;",
  "export const storyScreensAllowed = () => false;",
  "export const storyMayOpenEarly = () => false;",
  "export const setStoryOpenEarly = () => {};",
].join("\n");

/**
 * The harness is a development build, where story screens are allowed; the
 * store build has none while STORY_MODE_ON is off (story-flag.ts), so
 * neither may its screenshots. Serves the flag as that build has it, and
 * returns the check that it was, and that no word of Story shows.
 */
export async function asStoreBuild(context: BrowserContext) {
  let served = 0;
  if (!STORY_MODE_ON)
    await context.route(/\/story\/story-flag\.ts(\?|$)/, (route) => {
      served++;
      return route.fulfill({
        contentType: "text/javascript",
        body: STORY_OFF,
      });
    });
  return async (page: Page, where: string) => {
    if (STORY_MODE_ON) return;
    if (!served)
      throw new Error(
        `${where}: story-flag.ts was never asked for; did it move?`,
      );
    const words = await page.evaluate(() => document.body.innerText);
    if (/\bstory\b/i.test(words))
      throw new Error(`${where}: Story shows, and players do not have it yet`);
  };
}
