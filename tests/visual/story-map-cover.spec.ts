import { expect, test, type Page } from "@playwright/test";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { openHub, settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ACCOUNT, playerAt } from "./player-level";
import { alreadyTold, storyAfter, storyIs } from "./story-told";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The story's card pressed while its screens are still on their way, on a
// slow line (story/world/map-cover.ts): it answers at once, there is a way
// out, and it never ends in nothing.
const SMALL = { width: 667, height: 375 };
const card = (page: Page) => page.locator(".story-card");
const cover = (page: Page) => page.locator(".wm-cover");

/** The Lobby of a player the story is open to, its screens held back:
 *  `release` lets them through, or fails them. */
async function held(page: Page, lang = "en") {
  let release: (fail?: boolean) => void = () => {};
  const open = new Promise<boolean>((done) => (release = (f) => done(!!f)));
  await page.route(/story-screens/, async (route) =>
    (await open) ? route.abort() : route.continue(),
  );
  await playerAt(page, 2, { matches: 2, seen: 2 });
  await alreadyTold(page, { premiere: true, quip: true });
  await storyIs(page, storyAfter(0));
  await page.addInitScript(
    ([l, account]) => {
      localStorage.setItem("ea-locale", l);
      localStorage.setItem(
        `arena-guide:${account}`,
        JSON.stringify({ done: { bot: true }, started: true, steps: 4 }),
      );
    },
    [lang, ACCOUNT],
  );
  await openHub(page);
  return release;
}

test.describe("on a phone", () => {
  test.use({ viewport: SMALL, isMobile: true, hasTouch: true });
  for (const lang of ["en", "es", "vi", "zh-Hans", "ja", "ko"] as const)
    test(`clouds and a way out at once, then the map (${lang})`, async ({
      page,
    }, info) => {
      const release = await held(page, lang);
      await card(page).click();
      await expect(cover(page)).toBeVisible({ timeout: 1_000 });
      await expect(cover(page)).toContainText(
        MESSAGES[lang]["storymap.coming"],
      );
      await settle(page);
      expect(await layoutProblems(page, SMALL)).toEqual([]);
      await expectMarksWhole(page, `the story's cover ${lang}`);
      await snap(page, info, `story-cover-${lang}`);
      release();
      await expect(page.locator(".wm-screen .wm-head h2")).toBeVisible({
        timeout: 30_000,
      });
      await expect(cover(page)).toHaveCount(0);
    });

  test("its Back goes to the Lobby, and the map stays away", async ({
    page,
  }) => {
    const release = await held(page);
    await card(page).click();
    await cover(page).locator(".is-leave").click();
    await expect(cover(page)).toHaveCount(0);
    release();
    await page.waitForTimeout(1_500);
    await expect(page.locator(".wm-screen")).toHaveCount(0);
    await card(page).click();
    await expect(page.locator(".wm-screen .wm-head h2")).toBeVisible({
      timeout: 30_000,
    });
  });

  test("a download that fails says so, and the card is still there", async ({
    page,
  }) => {
    const release = await held(page);
    await card(page).click();
    await expect(cover(page)).toBeVisible();
    release(true);
    await expect(page.locator("#toast")).toContainText(
      MESSAGES.en["hub.toast.didntWork"],
    );
    await expect(cover(page)).toHaveCount(0);
    await expect(card(page)).toBeVisible();
  });
});

for (const size of [
  { width: 844, height: 390, inset: undefined, lang: "en" },
  { width: 852, height: 393, inset: ISLAND, lang: "vi" },
  { width: 1440, height: 900, inset: undefined, lang: "en" },
])
  test.describe(`${size.width}x${size.height}`, () => {
    test.use({ viewport: { width: size.width, height: size.height } });
    test("the clouds are whole there too", async ({ page }, info) => {
      await held(page, size.lang);
      if (size.inset) await setInsets(page, size.inset);
      await card(page).click();
      await expect(cover(page)).toBeVisible();
      await settle(page);
      expect(await layoutProblems(page, size)).toEqual([]);
      await snap(page, info, `story-cover-${size.width}x${size.height}`);
    });
  });
