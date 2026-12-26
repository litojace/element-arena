import { expect, test } from "@playwright/test";
import { openComic, stepOnce } from "./comic-reading";

/**
 * Whoever stands in the scenery (ComicActor.layer) has only a still, which
 * stays while the panel's live rigs play: with Reduce motion too, where it
 * once went with the others' and left its shadow alone on the ground.
 */
const PHONE = { width: 667, height: 375, phone: true };
const MODES = {
  "in full motion": () => {},
  "with Reduce motion": () => localStorage.setItem("ea-reduce-motion", "on"),
  "on Low graphics": () => localStorage.setItem("ea-graphics", "low"),
};
const COMIC = "ch1.sprout";

for (const [mode, before] of Object.entries(MODES))
  test(`who stands in the scenery shows ${mode}`, async ({ browser }) => {
    const { page, context } = await openComic(browser, COMIC, "en", PHONE, {
      before,
    });
    const figures = page.locator(
      ".sc-page.is-current .sc-panel.is-playing .sc-figures .sc-actor",
    );
    for (let step = 0; step < 20 && !(await figures.count()); step++)
      await stepOnce(page, () => page.locator(".sc-pages").click());
    const seen = await figures.evaluateAll((all) =>
      all.map((e) => getComputedStyle(e).visibility),
    );
    expect(seen.length, `${COMIC}: nobody in a layer`).toBeGreaterThan(0);
    expect(new Set(seen)).toEqual(new Set(["visible"]));
    await context.close();
  });
