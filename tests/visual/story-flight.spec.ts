/**
 * The flight between the story's world and a land's trail (story/world/
 * world-flight.ts; docs/story-world-map.md): it moves on the compositor
 * alone, changes the page only behind the clouds, leaves nothing behind,
 * can be turned round, and stands still when asked.
 */
import { expect, test, type Page } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { comicsRead } from "./story-comics-read";
import { openStoryMap } from "./story-trail-open";

/** The first land open, nothing won yet. */
const NEW_STORY = buildStoryState(
  { stages: [], claims: [] },
  STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: c.order === 1 })),
  STORY_CONTENT,
  STORY_CHAPTERS,
);

/** The comic the first trail leads to. */
const FIRST_COMIC = COMICS[0].id;

async function openMap(page: Page, still = false) {
  await page.setViewportSize({ width: 852, height: 393 });
  await comicsRead(page);
  await openStoryMap(page, "en", NEW_STORY, { still });
  await recordFlights(page);
}

interface Seen {
  /** The properties its animations change. */
  moved: string[];
  /** How whole the haze was when the page changed, each time. */
  hazeAtChange: number[];
  /** How much of the new page's card showed over the clouds then. */
  cardAtChange: number[];
  /** Nothing went anywhere: every animation only faded. */
  resting: boolean;
}
/** Writes down every animation the page starts from here on, and how thick
 *  the clouds are whenever the world and the trail change places. */
const recordFlights = (page: Page) =>
  page.evaluate(() => {
    const seen: Seen = {
      moved: [],
      hazeAtChange: [],
      cardAtChange: [],
      resting: true,
    };
    (window as any).__flight = seen;
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      const made = animate.call(this, frames, options);
      const changed = (made.effect as KeyframeEffect)
        .getKeyframes()
        .flatMap((k) => Object.keys(k))
        .filter((k) => !/offset|easing|composite/i.test(k));
      const places = new Set(
        (made.effect as KeyframeEffect)
          .getKeyframes()
          .map((k) => `${k.transform} ${k.translate}`),
      );
      if (places.size > 1) seen.resting = false;
      if (this.closest(".wm-screen")) seen.moved.push(...changed);
      return made;
    };
    const layer = document.querySelector(".wm-screen")!;
    const place = () =>
      layer.querySelector("[data-wm-place]")?.getAttribute("data-wm-place");
    let was = place();
    new MutationObserver(() => {
      if (place() === was) return;
      was = place();
      const clouds = layer.querySelector(".wm-clouds");
      const haze = clouds?.querySelector(".wm-haze");
      seen.hazeAtChange.push(
        haze
          ? Number(getComputedStyle(haze).opacity) *
              Number(getComputedStyle(clouds!).opacity)
          : 0,
      );
      const card = layer.querySelector(".wm-card");
      seen.cardAtChange.push(card ? Number(getComputedStyle(card).opacity) : 1);
    }).observe(layer, { childList: true });
  });
const seenFlights = (page: Page) =>
  page.evaluate(() => (window as any).__flight as Seen);

const press = (page: Page, button: string) =>
  page.locator(button).evaluate((b: HTMLElement) => b.click());
const landed = (page: Page, place: "world" | "trail") =>
  Promise.all([
    expect(page.locator(`.wm-screen [data-wm-place="${place}"]`)).toHaveCount(
      1,
    ),
    expect(page.locator(".wm-clouds")).toHaveCount(0),
  ]);
/** What a flight could have left on the page it brought in. */
const leftOver = (page: Page) =>
  page.evaluate(
    () =>
      Array.from(
        document.querySelectorAll(
          ".ww-core, .ww-pins > *, .wm-card, .wt-chests, .wm-stop, .wm-total",
        ),
      ).filter((el) =>
        el
          .getAnimations()
          .some(
            (a) =>
              a.effect &&
              !("animationName" in a) &&
              !("transitionProperty" in a),
          ),
      ).length,
  );

test("the way in and the way out change the page behind the clouds", async ({
  page,
}) => {
  await openMap(page);
  await press(page, "[data-wm-trail]");
  await expect(page.locator(".wm-clouds")).toHaveCount(1);
  await landed(page, "trail");
  await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1);
  expect(await leftOver(page)).toBe(0);

  await press(page, "[data-wm-back]");
  await landed(page, "world");
  expect(await leftOver(page)).toBe(0);
  const { moved, hazeAtChange, cardAtChange } = await seenFlights(page);
  expect(hazeAtChange).toEqual([1, 1]);
  expect(cardAtChange).toEqual([0, 0]);
  expect(new Set(moved)).toEqual(
    new Set(["opacity", "transform", "translate"]),
  );
});

test("a second tap on the way in changes nothing, the news waits to land", async ({
  page,
}) => {
  await openMap(page);
  await press(page, "[data-wm-trail]");
  await press(page, '[data-wm-region="3"]');
  await press(page, "[data-wm-trail]");
  await expect(page.locator(".wm-clouds")).toHaveCount(1);
  // Settled only once the clouds are gone.
  await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1);
  await expect(page.locator(".wm-clouds")).toHaveCount(0);
  await expect(page.locator('[data-trail-chapter="c1"]')).toHaveCount(1);
  expect((await seenFlights(page)).hazeAtChange).toHaveLength(1);
});

test("Back while landing turns round in the air", async ({ page }) => {
  await openMap(page);
  await press(page, "[data-wm-trail]");
  await page.locator("[data-wm-back]").waitFor();
  await press(page, "[data-wm-back]");
  await landed(page, "world");
  await expect(page.locator('[data-wm-region="1"]')).toBeVisible();
  expect((await seenFlights(page)).hazeAtChange).toEqual([1, 1]);
  expect(await leftOver(page)).toBe(0);
});

test("Back just before a trail's first comic opens: it stays shut", async ({
  page,
}) => {
  await comicsRead(page, [FIRST_COMIC]);
  await openStoryMap(page, "en", NEW_STORY, { still: false });
  // Pressed in the page, 250 ms after it settles: the comic is due at 450 ms,
  // and the clouds take 560 to close.
  await page.evaluate(() => {
    const layer = document.querySelector(".wm-screen")!;
    const watch = new MutationObserver(() => {
      if (!layer.querySelector(".wt-view[data-settled]")) return;
      watch.disconnect();
      setTimeout(() => {
        layer.querySelector<HTMLElement>("[data-wm-back]")!.click();
        (window as any).__wentBack = true;
      }, 250);
    });
    watch.observe(layer, { subtree: true, childList: true, attributes: true });
  });
  await press(page, "[data-wm-trail]");
  await page.waitForFunction(() => (window as any).__wentBack);
  await landed(page, "world");
  await page.waitForTimeout(4000);
  await expect(page.locator(".story-comic")).toHaveCount(0);
});

test("the Notebook's tab calls the flight off", async ({ page }) => {
  await openMap(page);
  await press(page, "[data-wm-trail]");
  await press(page, '[data-wm-tab="notebook"]');
  await expect(page.locator(".wm-clouds")).toHaveCount(0);
  await expect(page.locator('[data-wm-place="notebook"]')).toHaveCount(1);
});

test("Reduce motion only fades, through the same clouds", async ({ page }) => {
  await openMap(page, true);
  await press(page, "[data-wm-trail]");
  await expect(page.locator(".wm-clouds > img").first()).toBeAttached();
  await landed(page, "trail");
  await press(page, "[data-wm-back]");
  await landed(page, "world");
  const { hazeAtChange, cardAtChange, resting } = await seenFlights(page);
  expect(hazeAtChange).toEqual([1, 1]);
  expect(cardAtChange).toEqual([0, 0]);
  expect(resting).toBe(true);
});
