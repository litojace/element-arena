import { expect, test, type Page } from "@playwright/test";
import { expectNoFontFallback } from "./font-fallback";
import { box, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { skipFilm } from "./premiere-skip";
import { mainStages, storyAfter } from "./story-told";
import { openStoryMap } from "./story-trail-open";
import { ISLAND, layoutProblems, type Insets } from "./ui-measure";

/*
 * The story's film watched again from its map (apps/client/src/story/
 * premiere/replay.ts): a button in the masthead, on the world's page alone.
 */
type Size = { name: string; width: number; height: number; inset?: Insets };
const PHONE: Size = { name: "667x375", width: 667, height: 375 };
const SIZES: Size[] = [
  PHONE,
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, inset: ISLAND },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "1440x900", width: 1440, height: 900 },
];
const LANGS = ["en", "es", "vi", "zh-Hans", "ja", "ko"] as const;
/** Chapter 2 is under way: a map with something to come back to. */
const UNDERWAY = storyAfter(mainStages("c1"));

const button = (page: Page) => page.locator("[data-wm-film]");
const film = (page: Page) => page.locator(".is-premiere");
/** Who hasn't come down the map's buttons: what the film must lie clear of. */
const OTHERS =
  ".wm-region .wm-disc, .wm-region .wm-note, .wm-screen .rs-back, .wm-screen .rs-heading, .wm-screen .pm-tabs, .wm-card";

async function openMap(page: Page, size: Size, lang = "en") {
  await page.setViewportSize(size);
  return openStoryMap(page, lang, UNDERWAY, { inset: size.inset });
}
async function watch(page: Page) {
  await button(page).click();
  await expect(film(page)).toBeVisible({ timeout: 60_000 });
}

for (const size of SIZES)
  for (const lang of size === PHONE ? LANGS : (["en", "es", "vi"] as const))
    test(`its button lies clear of everything, ${lang} at ${size.name}`, async ({
      page,
    }, info) => {
      const errors = await openMap(page, size, lang);
      await settle(page);
      const mine = await box(page, "[data-wm-film]");
      expect(mine.height).toBeGreaterThanOrEqual(44);
      expect(mine.width).toBeGreaterThanOrEqual(44);
      const met = await page.evaluate((others) => {
        const a = document
          .querySelector("[data-wm-film]")!
          .getBoundingClientRect();
        return [...document.querySelectorAll(others)]
          .filter((e) => {
            const b = e.getBoundingClientRect();
            return (
              a.left < b.right &&
              b.left < a.right &&
              a.top < b.bottom &&
              b.top < a.bottom
            );
          })
          .map((e) => e.className);
      }, OTHERS);
      expect(met).toEqual([]);
      expect(await layoutProblems(page, size)).toEqual([]);
      await expectMarksWhole(page, `the film's button ${lang} ${size.name}`);
      await expectNoFontFallback(page, `the film's button ${lang}`);
      await snap(page, info, `story-film-again-${lang}-${size.name}`);
      // Nowhere but on the world.
      await page.click('[data-wm-tab="notebook"]');
      await expect(button(page)).toHaveCount(0);
      await page.click('[data-wm-tab="map"]');
      await page.click("[data-wm-trail]");
      await expect(page.locator(".wt-view")).toBeVisible();
      await expect(button(page)).toHaveCount(0);
      expect(errors).toEqual([]);
    });

for (const size of [PHONE, SIZES[2]])
  for (const lang of ["en", "vi", "es"] as const)
    test(`watched twice, it leads back to the map as it was, ${lang} at ${size.name}`, async ({
      page,
    }, info) => {
      test.setTimeout(150_000);
      const errors = await openMap(page, size, lang);
      await page.click('[data-wm-region="1"]');
      for (const leave of ["button", "escape"]) {
        await watch(page);
        await skipFilm(page);
        await settle(page);
        // Nothing to start: one way, back.
        const ways = page.locator(".sp-acts button");
        await expect(ways).toHaveCount(1);
        await expect(ways).toHaveAttribute("data-premiere", "back");
        if (leave === "button") {
          expect(await layoutProblems(page, size)).toEqual([]);
          await expectMarksWhole(page, `the film's end ${lang} ${size.name}`);
          await snap(page, info, `story-film-again-end-${lang}-${size.name}`);
          await ways.click();
        } else await page.keyboard.press("Escape");
        await expect(film(page)).toHaveCount(0);
        await expect(
          page.locator('[data-wm-region="1"].is-picked'),
        ).toBeVisible();
        await expect(button(page)).toBeFocused();
      }
      expect(errors).toEqual([]);
    });

test("one that can't be fetched says so, and plays once it can", async ({
  page,
}) => {
  test.setTimeout(150_000);
  await openMap(page, PHONE);
  const pictures = /\/scenery\/painted\/hum-sky[^/]*\.webp/;
  await page.route(pictures, (route) => route.abort());
  await button(page).click();
  await expect(page.locator("#toast")).toBeVisible({ timeout: 60_000 });
  await expect(film(page)).toHaveCount(0);
  await expect(page.locator(".wm-wait")).toHaveCount(0);
  await expect(button(page)).toBeVisible();
  await page.unroute(pictures);
  await watch(page);
});

test("the wait for it says so, and Back calls it off", async ({
  page,
}, info) => {
  test.setTimeout(150_000);
  await openMap(page, PHONE, "vi");
  let go!: () => void;
  const held = new Promise<void>((done) => (go = done));
  await page.route(/\/scenery\/painted\/hum-sky[^/]*\.webp/, async (route) => {
    await held;
    await route.continue();
  });
  await button(page).click();
  const sign = page.locator(".wm-wait.is-shown");
  await expect(sign).toHaveText(/phim/);
  await settle(page);
  await snap(page, info, "story-film-again-wait");
  await page.click("[data-wm-leave]");
  await expect(page.locator(".wm-screen")).toHaveCount(0);
  go();
  await page.waitForTimeout(5000);
  await expect(film(page)).toHaveCount(0);
});
