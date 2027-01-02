import { expect, test, type Page } from "@playwright/test";
import { openComic } from "./comic-reading";

/*
 * Rain in a comic's backdrop (story/comic/rain-nodes.ts): it falls and lands
 * for as long as its panel is read, its splashes only a few at once. With
 * Reduce motion it hangs still, and the puddles keep their rings.
 */

const PHONE = { width: 852, height: 393, phone: true } as const;
const SPLASHES = ".sc-page.is-current .sc-hit";

/** Where the streaks are now, and how many splashes of each kind show. */
const rain = (page: Page) =>
  page.evaluate((splashes) => {
    const falls = document.querySelectorAll(".sc-page.is-current .sc-fall");
    const shown = [...document.querySelectorAll(splashes)].filter(
      (hit) => Number(getComputedStyle(hit).opacity) > 0.05,
    );
    return {
      streaks: [...falls].map((fall) => getComputedStyle(fall).transform),
      shown: shown.length,
      rings: shown.filter((hit) => hit.matches(".is-ring")).length,
      all: document.querySelectorAll(splashes).length,
    };
  }, SPLASHES);

test("rain falls and lands, a few splashes at a time", async ({ browser }) => {
  const { context, page, errors } = await openComic(
    browser,
    "ch7.roof",
    "en",
    PHONE,
  );
  const first = await rain(page);
  // Far, near, and near once more before the signs.
  expect(first.streaks).toHaveLength(3);
  await expect
    .poll(async () => (await rain(page)).streaks)
    .not.toEqual(first.streaks);
  const counts: number[] = [];
  for (let i = 0; i < 12; i++) {
    counts.push((await rain(page)).shown);
    await page.waitForTimeout(90);
  }
  expect(Math.max(...counts)).toBeGreaterThan(0);
  expect(Math.max(...counts)).toBeLessThan(first.all / 2);
  expect(errors).toEqual([]);
  await context.close();
});

test("with Reduce motion rain hangs still, rings in its puddles", async ({
  browser,
}) => {
  const { context, page } = await openComic(browser, "ch7.roof", "en", PHONE, {
    saved: { "ea-reduce-motion": "on" },
  });
  const before = await rain(page);
  expect(before.rings).toBeGreaterThan(0);
  expect(before.shown).toBe(before.rings);
  await page.waitForTimeout(600);
  expect(await rain(page)).toEqual(before);
  await context.close();
});
