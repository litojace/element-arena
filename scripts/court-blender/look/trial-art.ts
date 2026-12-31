import { expect, type Page } from "@playwright/test";

/** Whose pictures the page's Sandstorm Canyon shows. */
export const ART = process.env.ART === "new" ? "new" : "today";
export const COURT = "sandstorm-canyon";

/**
 * Hands the page the court's new pictures in place of the painter the game
 * ships: the live list of courts (apps/client/src/courts/index.ts) stays as
 * it is, only the served file is changed, here.
 */
export async function useTrialArt(page: Page) {
  if (ART !== "new") return;
  await page.route(/\/courts\/index\.ts(?:\?|$)/, async (route) => {
    const response = await route.fetch(),
      body = await response.text(),
      from = /courts\/sandstorm-canyon\.ts/;
    expect(body, "the list of courts imports Sandstorm Canyon").toMatch(from);
    await route.fulfill({
      response,
      body: body.replace(from, "courts/painted/sandstorm-canyon.ts"),
    });
  });
}
