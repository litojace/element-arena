/** The story's screen for the proposed App Store shot (proposals.ts): chapter 1 only, no spoiler. */
import { expect } from "@playwright/test";
import { openOver, stepOnce } from "../../tests/visual/comic-reading";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { phone, type Scene } from "./scenes";

/** Chapter 1's second comic, where Wombolder and Terradon tell you what the Hum is. */
export const STORY_PAGE = { comic: "ch1.planA", page: "the-hum" };

/** How long the page's panels play, ms. */
function playsFor({ comic, page }: typeof STORY_PAGE) {
  const found = COMICS.find((c) => c.id === comic)?.pages.find(
    (p) => p.id === page,
  );
  if (!found)
    throw new Error(`app store story shot: ${comic} has no page "${page}"`);
  return found.panels.reduce((sum, panel) => sum + panel.ms, 0);
}

export const story: Scene = {
  name: "story",
  caption: "",
  storyOpen: true,
  async capture(page) {
    await skipTour(page);
    await openLobby(page);
    await phone(page);
    await openOver(page, STORY_PAGE.comic);
    const comic = page.locator(".story-comic");
    while ((await comic.getAttribute("data-page")) !== STORY_PAGE.page)
      await stepOnce(page, () => page.locator(".sc-pages").click());
    // Every bubble said and the camera at rest.
    await page.waitForTimeout(playsFor(STORY_PAGE) + 1200);
    await expect(comic).toHaveAttribute("data-page", STORY_PAGE.page);
  },
};
