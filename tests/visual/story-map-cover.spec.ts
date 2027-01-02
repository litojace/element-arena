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

  test("the map takes over without a blink: no Lobby between, the words stay", async ({
    page,
  }) => {
    const release = await held(page);
    // Its own pictures take a while too, so it waits in the clouds.
    await page.route(/painted\/(?!flight-)[^?]*\.webp$/, async (route) => {
      await new Promise((done) => setTimeout(done, 3_000));
      await route.continue();
    });
    await card(page).click();
    await expect(cover(page)).toBeVisible();
    await settle(page);
    await page.evaluate(() => {
      const seen = ((window as any).__takeover = {
        map: 0,
        lobby: 0,
        silent: 0,
        places: [] as number[],
      });
      const look = () => {
        const screens = Array.from(document.querySelectorAll(".wm-screen"));
        const map = screens.find((el) => !el.matches(".wm-cover"));
        const shown = (el: Element | null | undefined) =>
          el ? Number(getComputedStyle(el).opacity) : 0;
        // The trail is laid out behind them: its clouds part soon.
        if (map?.querySelector(".wt-view")) return;
        if (map) seen.map++;
        if (!screens.some((el) => shown(el) === 1)) seen.lobby++;
        const said = screens
          .map((el) => el.querySelector(".wm-coming .gate-spinner"))
          .filter((el) => shown(el?.parentElement) === 1);
        if (!said.length) seen.silent++;
        for (const el of said) {
          const top = Math.round(
            el!.parentElement!.getBoundingClientRect().top,
          );
          if (!seen.places.includes(top)) seen.places.push(top);
        }
        requestAnimationFrame(look);
      };
      look();
    });
    release();
    await expect(page.locator(".wt-view")).toBeVisible({
      timeout: 40_000,
    });
    const seen = await page.evaluate(() => (window as any).__takeover);
    expect(seen.map, "frames of the map's own wait").toBeGreaterThan(10);
    expect(seen, "frames between the two").toMatchObject({
      lobby: 0,
      silent: 0,
    });
    expect(seen.places, "where the words stand").toHaveLength(1);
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
