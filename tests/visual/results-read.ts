// Reading the results of a match (results/screen/) in a spec, as a player
// does: what stands beside the court, and what Details adds, one tap away.
import { expect, type Page } from "@playwright/test";
import { resultsProblems } from "./results-check";
import type { Insets } from "./ui-measure";

const front = (page: Page) => page.locator("#arena-overlay .rx");

/** What Details says, all of it; closed again after. */
export async function detailsText(page: Page) {
  await page.locator("#result-details").click();
  const sheet = page.locator(".rx-sheet");
  await expect(sheet).toBeVisible();
  const text = await sheet.innerText();
  await sheet.locator("[data-ui-close]").click();
  await expect(sheet).toHaveCount(0);
  return text;
}

/** A zone of the Spire just conquered. */
export interface Conquest {
  title: string;
  boss: string;
  /** What opens now, or that nothing is left. */
  next: string;
  /** The title its last floor gives. */
  prize: string;
}
/** The end of the climb that conquered it says all of it. */
export async function expectConquest(page: Page, c: Conquest) {
  const rx = front(page);
  await expect(rx).toHaveClass(/\bis-win\b/);
  await expect(rx.locator("h2")).toHaveText(c.title);
  await expect(rx.locator(".rx-moments")).toContainText(c.prize);
  await expect(rx.locator("#raid-retry")).toHaveText(/Climb again/);
  const more = await detailsText(page);
  expect(more).toContain(`${c.boss} defeated`);
  expect(more).toContain(c.next);
}

/**
 * The words stand where they stay. They come in one after the other, once a
 * boss has fallen; until then they wait unseen, a little lower and smaller,
 * and measured there one lies over the next.
 */
const wordsIn = (page: Page) =>
  page.waitForFunction(() =>
    document
      .querySelector("#arena-overlay .rx")!
      .getAnimations({ subtree: true })
      .every(
        (a) =>
          !(a instanceof CSSAnimation && a.animationName.startsWith("rx-")),
      ),
  );

/** Entitled `title`, whole and clear of the phone's edges. */
export async function expectResultsFit(
  page: Page,
  title: string,
  inset: Insets,
  touch = true,
) {
  await expect(front(page).locator("h2")).toHaveText(title);
  await wordsIn(page);
  // A phone's browser with all its bars: there the rewards scroll.
  const mayScroll = page.viewportSize()!.height < 320;
  expect(
    await resultsProblems(page, { inset, touch, mayScroll }),
    title,
  ).toEqual([]);
  await expect(page.locator("#raid-retry")).toBeInViewport({ ratio: 1 });
}
