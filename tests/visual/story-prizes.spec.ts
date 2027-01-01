/**
 * A story prize's tile never stands empty (story/world/prize-tiles.ts): the
 * open chapters' small prize pictures are fetched before the trails' and the
 * comics' paintings, and a tile whose picture is still on its way shows a dim
 * gift. On a slow network the first star chest's stickers were an empty dark
 * square for seconds in the Notebook (31 Dec 2026).
 */
import { expect, test, type Page } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { settle, snap } from "./helpers";
import { openStoryMap } from "./story-trail-open";

/** Every chapter won: each one's page is open in the Notebook. */
const WON = buildStoryState(
  {
    stages: STORY_CHAPTERS.flatMap((c) =>
      c.stages.map(({ id }) => ({
        id,
        stars: 7,
        bestSeconds: 60,
        clears: 1,
        encore: false,
      })),
    ),
    claims: [],
  },
  STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: true })),
  STORY_CONTENT,
  STORY_CHAPTERS,
);

/** A sticker or a frame's art, and a trail's painting (with a query it is
 *  the dev server's module that only says where the picture is). */
const PRIZE =
  /\/(stickers\/painted\/[^/]+\.webp|frames\/collection-[^/]+\.svg)$/;
const TRAIL = /\/trail\/painted\/[^/]+\.webp$/;
const isOf =
  (kind: RegExp) =>
  ({ pathname, search }: URL) =>
    !search && kind.test(pathname);
const nameOf = (url: string) => new URL(url).pathname.split("/").pop()!;

/** The prizes' pictures come only once what it returns is called. */
async function holdPrizes(page: Page) {
  let go!: () => void;
  const gate = new Promise<void>((resolve) => (go = resolve));
  await page.route(isOf(PRIZE), async (route) => {
    await gate;
    await route.continue().catch(() => undefined);
  });
  return go;
}

test.use({
  viewport: { width: 844, height: 390 },
  isMobile: true,
  hasTouch: true,
});

/** How far each prize tile's picture and its gift are faded in. */
const shown = (page: Page) =>
  page.locator(".wm-chests .wm-prize.is-item").evaluateAll((tiles) =>
    tiles.map((tile) => {
      const seen = (e: Element | null) =>
        e ? Number(getComputedStyle(e).opacity) : 0;
      return {
        picture: seen(tile.firstElementChild),
        gift: seen(tile.querySelector(".wm-prize-gift")),
      };
    }),
  );

test("the prizes' pictures come before the trails'", async ({ page }) => {
  let go!: () => void;
  const asked = { prizes: new Set<string>(), trails: new Set<string>() };
  page.on("request", (r) => {
    const url = new URL(r.url());
    if (isOf(PRIZE)(url)) asked.prizes.add(nameOf(r.url()));
    // (Chapter 1's may come from the Lobby, on purpose: story-ahead.ts gets
    // the trail Continue leads to once the hub has been up four seconds.)
    if (isOf(TRAIL)(url) && !nameOf(r.url()).startsWith("trail-c1-"))
      asked.trails.add(nameOf(r.url()));
  });
  const errors = await openStoryMap(page, "en", WON, {
    ready: async () => void (go = await holdPrizes(page)),
  });
  // Every chapter's four stickers (the Notebook hasn't been opened), and its
  // frame's ring.
  const stickers = () =>
    [...asked.prizes].filter((name) => name.endsWith(".webp"));
  await expect.poll(() => stickers().length).toBe(4 * STORY_CHAPTERS.length);
  await expect
    .poll(() => [...asked.prizes].filter((n) => n.endsWith("-ring.svg")).length)
    .toBeGreaterThanOrEqual(7);
  await page.waitForTimeout(1000);
  expect([...asked.trails], "a trail before the prizes").toEqual([]);
  go();
  await expect.poll(() => asked.trails.size).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

for (const { order, id } of STORY_CHAPTERS)
  test(`a prize still on its way shows a gift, then itself (${id})`, async ({
    page,
  }, info) => {
    let go!: () => void;
    const errors = await openStoryMap(page, "en", WON, {
      ready: async () => void (go = await holdPrizes(page)),
    });
    await page.click("[data-wm-tab='notebook']");
    await page.click(`.wm-chips [data-wm-region="${order}"]`);
    const tiles = page.locator(".wm-chests .wm-prize.is-item");
    const waiting = page.locator(".wm-chests .wm-prize.is-item.is-coming");
    await expect(waiting.first()).toBeVisible();
    await settle(page);
    const late = await waiting.count();
    expect(
      (await shown(page)).filter((t) => t.gift === 1 && t.picture === 0),
    ).toHaveLength(late);
    await snap(page, info, `story-prizes-coming-${id}`);

    go();
    await expect(waiting).toHaveCount(0);
    await settle(page);
    const all = await tiles.count();
    await expect
      .poll(() => shown(page))
      .toEqual(Array.from({ length: all }, () => ({ picture: 1, gift: 0 })));
    await snap(page, info, `story-prizes-in-${id}`);
    expect(errors).toEqual([]);
  });
