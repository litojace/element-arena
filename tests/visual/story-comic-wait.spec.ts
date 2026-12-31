import { expect, test, type Page } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { LOCALES } from "../../apps/client/src/i18n/all";
import { settle, snap } from "./helpers";
import { comicsRead } from "./story-comics-read";
import { openStoryMap } from "./story-trail-open";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND } from "./ui-measure";

// The wait for a story comic (story/world/comic-wait.ts, comic/comic-ahead.ts):
// it is got ready before it is opened, a line says so while there is still a
// wait, and leaving calls it off. On a slow phone the trail stood still for
// seconds with nothing to say a comic was coming, and one opened over the
// Lobby if the player had left meanwhile (27 Dec 2026).

const FIRST = COMICS[0];
/** A player who has just opened the story. */
const NEW = buildStoryState(
  { stages: [], claims: [] },
  STORY_CHAPTERS.map((c, i) => ({ chapter: c.id, released: i === 0 })),
  STORY_CONTENT,
  STORY_CHAPTERS,
);
/** The first comic's scenes, each painted in one picture or more. */
const SCENES = new Set(
  FIRST.pages.flatMap((p) => p.panels.map((panel) => panel.backdrop)),
);

/** A comic's own picture, by its address (a trail's sky borrows the comics'
 *  clouds and birds; with a query it is the dev server's module that only
 *  says where the picture is). */
const pictureOf = ({ pathname, search }: URL) => {
  const name = /\/scenery\/painted\/([^/]+)\.webp$/.exec(pathname)?.[1];
  return name && !search && !/clouds|birds/.test(name) ? name : undefined;
};
/** The comics' pictures come only once what it returns is called. */
async function holdPictures(page: Page) {
  let go!: () => void;
  const gate = new Promise<void>((resolve) => (go = resolve));
  await page.route(
    (url) => !!pictureOf(url),
    async (route) => {
      await gate;
      await route.continue().catch(() => undefined);
    },
  );
  return go;
}
/** Chapter 1 won, so its Notebook lists as many comics as a chapter has. */
const WON = buildStoryState(
  {
    stages: STORY_CHAPTERS[0].stages.map(({ id }) => ({
      id,
      stars: 7,
      bestSeconds: 60,
      clears: 1,
      encore: false,
    })),
    claims: [],
  },
  STORY_CHAPTERS.map((c, i) => ({ chapter: c.id, released: i === 0 })),
  STORY_CONTENT,
  STORY_CHAPTERS,
);
const COMICS_IN_ALL = 17;
const sign = (page: Page) => page.locator(".wm-wait.is-shown");
const comic = (page: Page) => page.locator(".story-comic");
/** Chapter 1's trail, its first comic's card up. */
async function openTrail(page: Page) {
  await page.click("[data-wm-trail]");
  await expect(page.locator(`[data-wm-read="${FIRST.id}"]`)).toBeVisible();
}

const PHONE = { width: 667, height: 375 };
test.use({ viewport: PHONE, isMobile: true, hasTouch: true });

test("the next comic's pictures are in before its trail is opened", async ({
  page,
}) => {
  const asked = new Set<string>();
  page.on("requestfinished", (r) => {
    const name = pictureOf(new URL(r.url()));
    if (name) asked.add(name);
  });
  await comicsRead(page, [FIRST.id]);
  await openStoryMap(page, "en", NEW);
  await expect
    .poll(() => asked.size, { timeout: 45_000 })
    .toBeGreaterThanOrEqual(SCENES.size);
  await expect(comic(page)).toHaveCount(0);
  // Its own, not everybody's.
  expect(asked.size).toBeLessThan(3 * SCENES.size);
});

/** A map whose comic's pictures wait for the call it returns. */
async function openHeld(
  page: Page,
  lang: string,
  options: Parameters<typeof openStoryMap>[3] = {},
) {
  let go!: () => void;
  await comicsRead(page, [FIRST.id]);
  const errors = await openStoryMap(page, lang, NEW, {
    ...options,
    ready: async () => void (go = await holdPictures(page)),
  });
  return { go, errors };
}

test("leaving while a comic is still coming calls it off", async ({ page }) => {
  const { go, errors } = await openHeld(page, "en");
  await openTrail(page);
  // It opens by itself: here, it would.
  await expect(sign(page)).toBeVisible({ timeout: 20_000 });
  await page.click("[data-wm-back]");
  await expect(sign(page)).toHaveCount(0);
  await expect(page.locator(".wm-region").first()).toBeVisible();
  go();
  await page.waitForTimeout(4000);
  await expect(comic(page)).toHaveCount(0);
  // And it opens the next time, as ever, the sign gone with the wait.
  await openTrail(page);
  await expect(comic(page)).toBeVisible({ timeout: 30_000 });
  await expect(sign(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

/** What the sign lies over, of what is read or pressed there. */
const over = (page: Page) =>
  page.evaluate(() => {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector(".wm-wait")!);
    const words = range.getBoundingClientRect();
    const on = document.querySelectorAll<HTMLElement>(
      ".wm-card, .wt-chests, .wt-view .wm-stop:not(.is-under), .wm-stamp, .wm-page-block :is(p, li, button, .wm-sub)",
    );
    /** The part of `el` on show: a list's rows past its edge aren't. */
    const seen = (el: Element) => {
      const { left, right, top, bottom } = el.getBoundingClientRect();
      const list = el.closest(".wm-comics")?.getBoundingClientRect();
      return {
        left,
        right,
        top: Math.max(top, list?.top ?? top),
        bottom: Math.min(bottom, list?.bottom ?? bottom),
      };
    };
    const hit = Array.from(on).filter((el) => {
      const b = seen(el);
      return (
        b.right > b.left &&
        b.bottom > b.top &&
        b.left < words.right &&
        b.right > words.left &&
        b.top < words.bottom &&
        b.bottom > words.top
      );
    });
    const out =
      words.left < 0 ||
      words.top < 0 ||
      words.right > innerWidth ||
      words.bottom > innerHeight - 8;
    // On the Notebook's page or off it, never across its edge; nor
    // under a notch.
    const page = document
      .querySelector(".wm-book-page")
      ?.getBoundingClientRect();
    const inside =
      !page ||
      (words.left >= page.left + 8 &&
        words.right <= page.right &&
        words.bottom <= page.bottom);
    const across = !inside && words.top < page.bottom;
    const root = getComputedStyle(document.documentElement);
    const notch = (side: string) =>
      parseFloat(root.getPropertyValue(`--safe-${side}`)) || 0;
    const notched =
      words.left < notch("left") || words.right > innerWidth - notch("right");
    return [
      ...hit.map((el) => el.className),
      ...(out ? ["the screen's edge"] : []),
      ...(across ? ["the Notebook page's edge"] : []),
      ...(notched ? ["the notch"] : []),
    ];
  });

const SIZES = [
  ...LOCALES.map(({ id }) => ({ lang: id, ...PHONE, name: "667x375" })),
  {
    lang: "vi",
    width: 852,
    height: 393,
    name: "852x393-island",
    inset: ISLAND,
  },
  { lang: "es", width: 1440, height: 900, name: "1440x900" },
  { lang: "en", width: 844, height: 390, name: "844x390" },
];
for (const { lang, name, inset, ...size } of SIZES)
  test(`the sign reads whole, over nothing else, in ${lang} at ${name}`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    const { errors } = await openHeld(page, lang, { inset });
    await openTrail(page);
    await expect(sign(page)).toBeVisible({ timeout: 20_000 });
    await settle(page);
    await snap(page, info, `story-comic-wait-${lang}-${name}`);
    expect(await over(page), "on the trail").toEqual([]);
    await expectMarksWhole(page, `story-comic-wait-${lang}`);

    await page.click("[data-wm-back]");
    await page.click('[data-wm-tab="notebook"]');
    await page.click('.wm-chips [data-wm-region="1"]');
    await page.locator(".wm-comics [data-wm-read]").first().click();
    await expect(sign(page)).toBeVisible({ timeout: 20_000 });
    await settle(page);
    await snap(page, info, `story-comic-wait-notebook-${lang}-${name}`);
    expect(await over(page), "in the Notebook").toEqual([]);
    expect(errors).toEqual([]);
  });

for (const { lang, name, inset, ...size } of SIZES)
  test(`the sign lies on none of a full Notebook's comics, in ${lang} at ${name}`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    const errors = await openStoryMap(page, lang, WON, {
      inset,
      ready: async () => {
        await page.evaluate(
          async ([path, total]) =>
            (await import(/* @vite-ignore */ path)).listComics(total),
          ["/story-comics.ts", COMICS_IN_ALL] as const,
        );
        await holdPictures(page);
      },
    });
    await page.click('[data-wm-tab="notebook"]');
    await page.click('.wm-chips [data-wm-region="1"]');
    const comics = page.locator(".wm-comics [data-wm-read]");
    await expect(comics).toHaveCount(COMICS_IN_ALL);
    const row = await comics.first().boundingBox();
    await comics.first().click();
    await expect(sign(page)).toBeVisible({ timeout: 20_000 });
    await settle(page);
    await snap(page, info, `story-comic-wait-full-${lang}-${name}`);
    expect(await over(page)).toEqual([]);
    // The comic asked for stays where it was tapped, whole.
    expect(await comics.first().boundingBox()).toEqual(row);
    await expect(comics.first()).toBeInViewport({ ratio: 1 });
    await expectMarksWhole(page, `story-comic-wait-full-${lang}`);
    expect(errors).toEqual([]);
  });
