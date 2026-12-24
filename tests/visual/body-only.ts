import { expect, type Page } from "@playwright/test";

/** The skins' own effects, as the harness serves them, and where they start
 *  to draw. */
const SKIN_FX_FILE = /\/apps\/client\/src\/skins\/skin-fx\.ts(?:\?|$)/;
const DRAWS = /export function drawSkinFx\([^)]*\) \{/;

/**
 * Fighters without the effects of their skins (rings on the floor, stars,
 * embers), for a test that measures a body by its pixels. Reduce motion
 * holds those effects still, it doesn't take them away, so a ring round the
 * feet would pass for the feet. Call it before the page opens.
 */
export async function bodyOnly(page: Page) {
  await page.route(SKIN_FX_FILE, async (route) => {
    const response = await route.fetch(),
      body = await response.text();
    expect(
      body,
      `bodyOnly: drawSkinFx not found in ${route.request().url()}`,
    ).toMatch(DRAWS);
    await route.fulfill({
      response,
      body: body.replace(DRAWS, (start) => `${start} return;`),
    });
  });
}
