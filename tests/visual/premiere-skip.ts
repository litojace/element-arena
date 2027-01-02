import { expect, type Page } from "@playwright/test";
import { MOMENT_MS } from "../../apps/client/src/app/lobby-visit";
import { CLICK_AFTER_LIFT_MS } from "../../apps/client/src/story/press-guard";

/** Hold a story screen's Skip until `left` is so (hold-skip.ts). */
async function holdSkip(page: Page, screen: string, left: () => Promise<void>) {
  const skip = page.locator(`${screen} .hold-skip`);
  await expect(skip).toBeVisible();
  const { x, y, width, height } = (await skip.boundingBox())!;
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await left();
  await page.mouse.up();
  // The click of that lift presses nothing (press-guard.ts): no finger comes
  // down again this soon, but a test's would.
  await page.waitForTimeout(CLICK_AFTER_LIFT_MS + 50);
}
/**
 * The film comes by itself as the Lobby comes free (app/lobby-moment.ts). A
 * slow runner can still be loading it then, and it waits for the next such
 * moment: PLAY's picker opened and closed, as a player would.
 */
export async function filmComes(page: Page) {
  const film = page.locator(".story-comic.is-premiere");
  const came = () =>
    film
      .waitFor({ timeout: MOMENT_MS + 2_000 })
      .then(() => true)
      .catch(() => false);
  for (let visit = 0; visit < 5; visit++) {
    if (await came()) return;
    await page.locator("#lobby-play").click();
    await expect(page.locator(".play-modes")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".play-modes")).toHaveCount(0);
  }
  await expect(film).toBeVisible({ timeout: MOMENT_MS });
}
/** The film's, which goes to its title. */
export const skipFilm = (page: Page) =>
  holdSkip(page, ".is-premiere", () =>
    expect(page.locator(".sp-title")).toBeVisible(),
  );
/** A comic's, which leaves it. */
export const skipComic = (page: Page) =>
  holdSkip(page, ".story-comic:not(.is-premiere)", () =>
    expect(page.locator(".story-comic")).toHaveCount(0),
  );
