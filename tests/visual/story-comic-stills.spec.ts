import { expect, test, type Page } from "@playwright/test";
import { openComic, stepOnce } from "./comic-reading";

/**
 * What a comic's panels keep when they don't play in full: a word that
 * never finishes stays dim in the dark (never a plain black panel, which
 * reads as a picture that failed to load), and a bite the held pose has
 * already eaten isn't left in the air.
 */
const PHONE = { width: 667, height: 375, phone: true };
const MODES = [
  ["in full motion", {}],
  ["with Reduce motion", { "ea-reduce-motion": "on" }],
  ["on Low graphics", { "ea-graphics": "low" }],
] as const;

/** Open `comic` and step on until page `id` is the one read. */
async function readTo(page: Page, id: string) {
  const comic = page.locator(".story-comic");
  for (let i = 0; i < 20; i++) {
    if ((await comic.getAttribute("data-page")) === id) return;
    await stepOnce(page, () => page.locator(".sc-pages").click());
  }
  throw new Error(`page ${id} never came`);
}
const opacityOf = (page: Page, selector: string) =>
  page
    .locator(`.sc-page.is-current ${selector}`)
    .last()
    .evaluate((e) => Number(getComputedStyle(e).opacity));

for (const [mode, saved] of MODES)
  test(`the last cut-off word stays dim in the dark ${mode}`, async ({
    browser,
  }) => {
    const { page, context } = await openComic(
      browser,
      "ch4.evening",
      "en",
      PHONE,
      { saved },
    );
    await readTo(page, "in-the-dark");
    // It dims from 2.9 s, in 0.7 s.
    await page.waitForTimeout(4500);
    expect(await opacityOf(page, ".sc-sound")).toBeCloseTo(0.5, 1);
    await context.close();
  });

test("Low graphics: a bite the still has eaten isn't left in the air", async ({
  browser,
}) => {
  const { page, context } = await openComic(
    browser,
    "ch4.morning",
    "en",
    PHONE,
    { saved: { "ea-graphics": "low" } },
  );
  await readTo(page, "just-nice");
  expect(await opacityOf(page, ".sc-prop.is-eaten")).toBe(0);
  await context.close();
});
