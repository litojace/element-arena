/** The story's screen for shot 2 (story-shot.ts): chapter 1 only, no spoiler. */
import { expect, type Page } from "@playwright/test";
import { openOver, stepOnce } from "../../tests/visual/comic-reading";
import { openLobby, skipTour } from "../../tests/visual/helpers";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { phone, type Scene } from "./scenes";

/** Chapter 1's first comic, where Wombolder bursts out of the road to say hi. */
export const STORY_PAGE = { comic: "ch1.opening", page: "burst" };
/** Air kept round the panel and its buttons in the capture, in points. */
const AIR = 8;

/** How long the page's panels play, ms. */
function playsFor({ comic, page }: typeof STORY_PAGE) {
  const found = COMICS.find((c) => c.id === comic)?.pages.find(
    (p) => p.id === page,
  );
  if (!found)
    throw new Error(`app store story shot: ${comic} has no page "${page}"`);
  return found.panels.reduce((sum, panel) => sum + panel.ms, 0);
}

/** The panel and the row of buttons under it, without the black round them. */
async function panelAndButtons(page: Page) {
  const box = async (selector: string) => {
    const found = await page
      .locator(selector)
      .filter({ visible: true })
      .first();
    const b = await found.boundingBox();
    if (!b) throw new Error(`app store story shot: no ${selector} on screen`);
    return b;
  };
  const [panel, back, next] = await Promise.all(
    [".sc-panel.is-shown", ".sc-back", ".sc-next"].map(box),
  );
  const x0 = Math.min(panel.x, back.x) - AIR;
  const x1 = Math.max(panel.x + panel.width, next.x + next.width) + AIR;
  const y0 = panel.y - AIR;
  const y1 = Math.max(back.y + back.height, next.y + next.height) + AIR;
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}

export const story: Scene = {
  name: "story",
  caption: "",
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
  crop: panelAndButtons,
};
