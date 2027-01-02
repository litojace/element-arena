/**
 * The story shows only once its pictures are in (story/world/world-map.ts
 * `arrive`, world-flight.ts): a new player's first sight of it was an empty
 * sea with black rings on it, and a trail's title and card over a dark
 * ground (30 Dec 2026). Until then the clouds stay closed, say so if it
 * takes long, and Back leaves.
 */
import { expect, test, type Page } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { LOCALES } from "../../apps/client/src/i18n/all";
import { openHub, openPlayModes, settle, skipTour, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { comicsRead } from "./story-comics-read";
import { ISLAND, setInsets, type Insets } from "./ui-measure";

/** The first land open, nothing won yet. */
const NEW_STORY = buildStoryState(
  { stages: [], claims: [] },
  STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: c.order === 1 })),
  STORY_CONTENT,
  STORY_CHAPTERS,
);
const FIRST = STORY_CHAPTERS[0];
const PHONE = { width: 667, height: 375 };
test.use({ viewport: PHONE, isMobile: true, hasTouch: true });

/** The world's land and Keepers, and a trail's painting (with a query it is
 *  the dev server's module that only says where the picture is). */
const LAND = /\/story\/world\/painted\/(?!flight)[^/]+\.webp$/;
const KEEPER = /\/raid-splash\/[^/]+-thumb\.webp$/;
const TRAIL = /\/trail\/painted\/[^/]+\.webp$/;
const isOf =
  (...kinds: RegExp[]) =>
  ({ pathname, search }: URL) =>
    !search && kinds.some((kind) => kind.test(pathname));

/** Those pictures come only once what it returns is called. */
async function hold(page: Page, ...kinds: RegExp[]) {
  let go!: () => void;
  const gate = new Promise<void>((resolve) => (go = resolve));
  await page.route(isOf(...kinds), async (route) => {
    await gate;
    await route.continue().catch(() => undefined);
  });
  return go;
}

/** Writes down what can be seen of the page while a picture of it is missing:
 *  whenever the clouds over the screen aren't whole. And a cloud that shows
 *  before its own picture is in: it would pop up instead of fading in. */
const watchForGaps = (page: Page) =>
  page.evaluate(() => {
    const seen: string[] = ((window as any).__gaps = []);
    const look = () => {
      requestAnimationFrame(look);
      const layer = document.querySelector(".wm-screen:not(.is-leaving)");
      if (!layer) return;
      const haze = layer.querySelector(".wm-haze");
      const clouds = layer.querySelector(".wm-clouds");
      const cover =
        haze && clouds
          ? Number(getComputedStyle(haze).opacity) *
            Number(getComputedStyle(clouds).opacity)
          : 0;
      const missing = (images: string) =>
        Array.from(layer.querySelectorAll<HTMLImageElement>(images)).filter(
          (img) => !(img.complete && img.naturalWidth),
        );
      const banks = layer.querySelector(".wm-banks");
      if (banks && Number(getComputedStyle(banks).opacity) > 0)
        for (const img of missing(".wm-banks img"))
          seen.push(`cloud ${img.src.split("/").pop()}`);
      if (cover > 0.99) return;
      const page = layer.querySelector(".wm-map, .wm-book");
      if (!page) seen.push(`no page (cover ${cover})`);
      for (const img of missing("img:not(.wm-banks img)"))
        seen.push(img.src.split("/").pop()!);
      if (layer.querySelector(".wt-view.is-loading")) seen.push("trail hidden");
    };
    requestAnimationFrame(look);
  });
const gaps = (page: Page) =>
  page.evaluate(() => [...new Set((window as any).__gaps as string[])]);

interface Ways {
  lang?: string;
  still?: boolean;
  inset?: Insets;
}
/** The Lobby of a player the story has just opened to. */
async function openLobby(
  page: Page,
  { lang = "en", still = false, inset }: Ways = {},
) {
  await skipTour(page);
  await page.addInitScript(
    ({ state, lang, still }) => {
      (window as any).__story = state;
      localStorage.setItem("ea-locale", lang);
      if (still) localStorage.setItem("ea-reduce-motion", "on");
    },
    { state: NEW_STORY, lang, still },
  );
  await comicsRead(page);
  const errors = await openHub(page);
  if (inset) await setInsets(page, inset);
  await watchForGaps(page);
  return errors;
}
/** The map itself, not the cover it comes in over (map-cover.ts). */
const MAP = ".wm-screen:not(.wm-cover)";
async function tapStory(page: Page) {
  await openPlayModes(page);
  await page.locator('.play-modes [data-play="story"]').click();
  await expect(page.locator(`${MAP} .wm-clouds`)).toBeVisible();
}
/** Opened on a chapter's trail, as from a stage's results. */
const openOnTrail = (page: Page) =>
  page.evaluate(
    async ({ entry, from }) => {
      const { openStoryMap } = await import(entry);
      await openStoryMap({
        api: async (path: string) => (await fetch(path)).json(),
        leave: "lobby",
        from,
      });
    },
    {
      entry: `/@fs${process.cwd()}/apps/client/src/story/world/story-entry.ts`,
      from: FIRST.stages[0].id,
    },
  );

const words = (page: Page) => page.locator(`${MAP} .wm-coming.is-shown`);
const regions = (page: Page) => page.locator(".wm-region");
const landed = async (page: Page) => {
  await expect(page.locator(".wm-clouds")).toHaveCount(0, { timeout: 20_000 });
  await expect(page.locator(".wm-card")).toBeVisible();
};

test("the world waits for its land and its Keepers' faces", async ({
  page,
}) => {
  const goLand = await hold(page, LAND);
  const goKeepers = await hold(page, KEEPER);
  const errors = await openLobby(page);
  await tapStory(page);
  await expect(words(page)).toBeVisible();
  await expect(regions(page)).toHaveCount(0);
  goLand();
  await page.waitForTimeout(1500);
  await expect(regions(page), "the faces aren't in yet").toHaveCount(0);
  goKeepers();
  await landed(page);
  await expect(regions(page).first()).toBeVisible();
  expect(await gaps(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test("a trail opened first waits for its painting", async ({ page }) => {
  const go = await hold(page, TRAIL);
  await openLobby(page);
  await openOnTrail(page);
  await expect(words(page)).toBeVisible();
  await expect(page.locator(".wm-card, .wt-chests")).toHaveCount(0);
  go();
  await landed(page);
  await expect(page.locator(".wt-view")).toBeVisible();
  expect(await gaps(page)).toEqual([]);
});

test("so does the flight down to one, for longer than it used to", async ({
  page,
}) => {
  const go = await hold(page, TRAIL);
  await openLobby(page);
  await tapStory(page);
  await landed(page);
  await page.click("[data-wm-trail]");
  await expect(words(page)).toBeVisible();
  // (It gave up after three seconds.)
  await page.waitForTimeout(4000);
  await expect(words(page)).toBeVisible();
  go();
  await landed(page);
  expect(await gaps(page)).toEqual([]);
});

test("clouds the browser has let go of fade in again", async ({ page }) => {
  await openLobby(page);
  await tapStory(page);
  await landed(page);
  // As after a long look at the map: not in its memory, nor in its cache.
  const browser = await page.context().newCDPSession(page);
  await browser.send("Network.clearBrowserCache");
  await browser.send("HeapProfiler.collectGarbage");
  const go = await hold(page, /\/painted\/flight-\d\.webp$/);
  await page.click("[data-wm-trail]");
  await page.waitForTimeout(1000);
  go();
  await expect(page.locator(".wt-view")).toBeVisible();
  await landed(page);
  expect(await gaps(page)).toEqual([]);
});

test("no key reaches a page before it is seen", async ({ page }) => {
  const go = await hold(page, TRAIL);
  await openLobby(page);
  await tapStory(page);
  await landed(page);
  await page.click("[data-wm-trail]");
  await expect(words(page)).toBeVisible();
  await expect(page.locator(".wt-view .wm-stop").first()).toBeAttached();
  const outside = () =>
    page.evaluate(() => {
      const el = document.activeElement!;
      return el.closest(".wm-page") && !el.closest(".wm-head")
        ? el.outerHTML.slice(0, 80)
        : "";
    });
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press("Tab");
    expect(await outside()).toBe("");
  }
  go();
  await landed(page);
  await page.focus(".wm-card .ui-btn.is-primary");
  expect(await outside()).not.toBe("");
});

test("Back leaves while it waits, and nothing opens afterwards", async ({
  page,
}) => {
  const go = await hold(page, LAND);
  const errors = await openLobby(page);
  await tapStory(page);
  await expect(words(page)).toBeVisible();
  await page.click("[data-wm-leave]");
  await expect(page.locator(".wm-screen")).toHaveCount(0);
  go();
  await page.waitForTimeout(1500);
  await expect(page.locator(".wm-screen")).toHaveCount(0);
  // The next time, it opens.
  if (!(await page.locator(".play-modes").isVisible()))
    await openPlayModes(page);
  await page.locator('.play-modes [data-play="story"]').click();
  await landed(page);
  expect(errors).toEqual([]);
});

test("the Notebook asked for meanwhile is what opens", async ({ page }) => {
  const go = await hold(page, LAND);
  await openLobby(page);
  await tapStory(page);
  await page.click('[data-wm-tab="notebook"]');
  await expect(page.locator('[data-wm-tab="notebook"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  go();
  await expect(page.locator(".wm-book")).toBeVisible({ timeout: 20_000 });
  await expect(regions(page)).toHaveCount(0);
  await expect(page.locator(".wm-clouds")).toHaveCount(0);
  expect(await gaps(page)).toEqual([]);
});

test("pictures that never come don't keep it shut", async ({ page }) => {
  await hold(page, LAND);
  await openLobby(page);
  await tapStory(page);
  await page.waitForTimeout(8000);
  await expect(regions(page)).toHaveCount(0);
  await landed(page);
  await expect(regions(page).first()).toBeVisible();
});

test("Reduce motion: the clouds stand still, then fade", async ({ page }) => {
  const go = await hold(page, LAND);
  await openLobby(page, { still: true });
  await tapStory(page);
  await expect(words(page)).toBeVisible();
  const bank = () =>
    page
      .locator(`${MAP} .wm-banks > img`)
      .first()
      .evaluate((el) => {
        const { x, y, width } = el.getBoundingClientRect();
        return [x, y, width].map(Math.round);
      });
  const before = await bank();
  await page.waitForTimeout(1500);
  expect(await bank()).toEqual(before);
  go();
  await landed(page);
  expect(await gaps(page)).toEqual([]);
});

test("the Lobby gets it all ahead: the story opens without asking", async ({
  page,
}) => {
  // It waits out the Lobby's own downloads, then every picture in turn: about
  // 20 seconds here, and CI runs it up to two and a half times slower.
  test.setTimeout(180_000);
  const asked = new Set<string>();
  page.on("requestfinished", (r) => {
    const url = new URL(r.url());
    if (isOf(LAND, KEEPER, TRAIL)(url)) asked.add(url.pathname);
  });
  await openLobby(page);
  await expect
    .poll(() => [...asked].filter((p) => TRAIL.test(p)).length, {
      timeout: 60_000,
    })
    .toBeGreaterThan(2);
  // Its last picture is in once no more come.
  let count = -1;
  await expect
    .poll(
      () => {
        const same = count === asked.size;
        count = asked.size;
        return same;
      },
      { timeout: 30_000, intervals: [2000] },
    )
    .toBe(true);
  const ahead = new Set(asked);
  /** What the page on show draws that was not fetched before the tap. */
  const late = async () =>
    (
      await page
        .locator(".wm-screen img")
        .evaluateAll((all) =>
          (all as HTMLImageElement[]).map((img) => img.currentSrc),
        )
    )
      .map((src) => new URL(src))
      .filter(
        (url) => isOf(LAND, KEEPER, TRAIL)(url) && !ahead.has(url.pathname),
      )
      .map((url) => url.pathname);
  await tapStory(page);
  await landed(page);
  expect(await late(), "on the world").toEqual([]);
  await page.click("[data-wm-trail]");
  await expect(page.locator(".wt-view")).toBeVisible();
  await landed(page);
  expect(await late(), "on the trail").toEqual([]);
  expect(await gaps(page)).toEqual([]);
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
];
for (const { lang, name, inset, ...size } of SIZES)
  test(`the words read whole on the clouds, in ${lang} at ${name}`, async ({
    page,
  }, info) => {
    await page.setViewportSize(size);
    await hold(page, LAND);
    await openLobby(page, { lang, inset, still: true });
    await tapStory(page);
    await expect(words(page)).toBeVisible();
    await settle(page);
    await snap(page, info, `story-map-wait-${lang}-${name}`);
    await expectMarksWhole(page, `story-map-wait-${lang}`);
    const spot = await page.evaluate(() => {
      const range = document.createRange();
      range.selectNodeContents(
        document.querySelector(".wm-screen:not(.wm-cover) .wm-coming")!,
      );
      const { top, left, right } = range.getBoundingClientRect();
      const head = document.querySelector(".wm-head")!.getBoundingClientRect();
      return {
        underTheMasthead: top - head.bottom,
        offMiddle: Math.abs((left + right) / 2 - innerWidth / 2),
      };
    });
    expect(spot.underTheMasthead).toBeGreaterThan(20);
    expect(spot.offMiddle).toBeLessThan(2);
  });
