import { expect, test, type Browser } from "@playwright/test";
import { LOCALES, MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { FINALE_COMICS } from "../helpers/finale-comics";
import { settle, snap } from "./helpers";
import { openStoryMap, pickStop } from "./story-trail-open";
import { layoutProblems } from "./ui-measure";

/*
 * The finale on the world map, on its trail and in the Notebook: it goes by
 * its name on every card, never by a number, and its comics by their own
 * titles.
 */
const LAST = "finale-t5";
/** Every stage won, but for `left`. */
function wonBut(left?: string) {
  const won = STORY_CHAPTERS.flatMap((c) =>
    c.stages.map(({ id }) => id).filter((id) => id !== left),
  );
  return buildStoryState(
    {
      stages: won.map((id) => ({
        id,
        stars: 3,
        encore: false,
        bestSeconds: 90,
        clears: 1,
      })),
      claims: won.map((id) => `stage:${id}`),
    },
    STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: true })),
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
}

async function openMap(browser: Browser, lang: Locale, left?: string) {
  const page = await browser.newPage({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = await openStoryMap(page, lang, wonBut(left));
  return { page, errors };
}

for (const { id: lang } of LOCALES)
  test(`until it is won, the finale keeps its name and note (${lang})`, async ({
    browser,
  }, info) => {
    const { page, errors } = await openMap(browser, lang, LAST);
    await expect(page.locator('.wm-map [data-wm-region="8"] .wm-q')).toHaveText(
      "?",
    );
    await page.click("[data-wm-tab='notebook']");
    const chip = page.locator('.wm-chips [data-wm-region="8"]');
    await expect(chip).toHaveText("?");
    await chip.click();
    await expect(page.locator(".wm-book-page > .wm-card-title")).toHaveText(
      "???",
    );
    await expect(page.locator(".wm-stamp")).toHaveText("?");
    await expect(page.locator(".wm-stamp")).not.toHaveClass(/is-got/);
    // It has no Keeper to beat.
    await expect(page.locator(".wm-stamp + .wm-line")).toHaveText(
      MESSAGES[lang]["storymap.book.stamp.todoFinale"],
    );
    await settle(page);
    await snap(page, info, `finale-before-the-win-${lang}`);
    expect(await layoutProblems(page, { phone: true })).toEqual([]);
    expect(errors).toEqual([]);
  });

for (const { id: lang } of LOCALES)
  test(`the finale goes by its name on the map (${lang})`, async ({
    browser,
  }, info) => {
    const { page, errors } = await openMap(browser, lang);
    const words = MESSAGES[lang];
    const label = words["story.finale.kicker"];
    const looks = async (what: string) => {
      await settle(page);
      await snap(page, info, `finale-${what}-${lang}`);
      await expect(page.locator(".wm-screen")).not.toContainText("undefined");
      expect(await layoutProblems(page, { phone: true }), what).toEqual([]);
    };

    // It stands lowest on the map: what it has under its art is whole, above
    // the screen's edge. Its stars, and once it is picked its name, clear of
    // the ring round it (a shadow, 7 px wide).
    const roomFor = (part: string) =>
      page.locator('.wm-map [data-wm-region="8"]').evaluate((region, part) => {
        const box = (part: string) =>
          region.querySelector(part)!.getBoundingClientRect();
        return {
          above: box(part).top - box(".wm-disc").bottom,
          below: innerHeight - box(part).bottom,
        };
      }, part);
    await expect(
      page.locator('.wm-map [data-wm-region="8"] .wm-count'),
    ).toBeVisible();
    expect(
      (await roomFor(".wm-count")).below,
      "under its stars",
    ).toBeGreaterThanOrEqual(4);
    await page.click('[data-wm-region="8"]');
    await expect(page.locator(".wm-card .wm-kick")).toHaveText(label);
    await expect(page.locator(".wm-card .wm-card-title")).toHaveText(
      words["story.finale.title"],
    );
    const name = page.locator('.wm-map [data-wm-region="8"] .wm-name');
    await expect(name).toHaveText(words["story.finale.title"]);
    const room = await roomFor(".wm-name");
    expect(room.above, "from its ring to its name").toBeGreaterThanOrEqual(7);
    expect(room.below, "under its name").toBeGreaterThanOrEqual(4);
    const plaza = (await page
      .locator(".wm-map .wm-mark.is-start")
      .boundingBox())!;
    expect(
      (await name.boundingBox())!.x - (plaza.x + plaza.width),
      "from the Plaza's name to its own",
    ).toBeGreaterThanOrEqual(4);
    await looks("region");

    await page.click("[data-wm-tab='notebook']");
    const told = page.locator('[data-sofar="finale"]');
    await expect(told.locator(".wm-sub")).toHaveText(label);
    await expect(told.locator(".wm-card-title")).toHaveText(
      words["story.finale.title"],
    );
    await looks("sofar");
    await page.click('.wm-chips [data-wm-region="8"]');
    await expect(page.locator(".wm-book-page > .wm-card-title")).toHaveText(
      words["story.finale.title"],
    );
    await expect(page.locator(".wm-stamp.is-got")).toHaveText(
      words["storymap.note.1"],
    );
    await expect(page.locator(".wm-comics li > span")).toHaveText(
      FINALE_COMICS.map((c) => words[c.title]),
    );
    await looks("notebook");

    await page.click("[data-wm-tab='map']");
    await page.click("[data-wm-trail]");
    await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
      timeout: 15_000,
    });
    await pickStop(page, LAST);
    await expect(page.locator(".wm-card.is-stop .wm-kick")).toHaveText(label);
    await looks("stage");
    // Its prizes' names have room: nothing slides under Play.
    expect(
      await page
        .locator(".wm-card.is-stop")
        .evaluate((card) => card.scrollHeight - card.clientHeight),
    ).toBeLessThanOrEqual(0);
    await page.click(".wm-card.is-stop .wm-prize.is-title");
    await expect(page.locator(".item-preview .ip-kicker")).toHaveText(label);
    await settle(page);
    await snap(page, info, `finale-prize-${lang}`);
    await page.click(".item-preview [data-ip-close]");
    await page.click('[data-wm-chest="5"]');
    await expect(page.locator(".wm-card.is-chest .wm-kick")).toHaveText(label);
    await looks("chest");
    expect(errors).toEqual([]);
  });
