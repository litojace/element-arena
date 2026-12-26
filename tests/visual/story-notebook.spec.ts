import { expect, test, type Page } from "@playwright/test";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { openStoryMap } from "./story-trail-open";
import { ISLAND, layoutProblems, type Insets } from "./ui-measure";

/*
 * A chapter's page in the World Notebook with as many comics as a whole
 * chapter has (story/world/book-list.ts): the four star chests stay whole
 * beside them, the comics scroll in their own column and show that they do,
 * and a comic read there comes back to the same place in the list.
 */
type Size = { name: string; width: number; height: number; inset?: Insets };
const SIZES: Size[] = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, inset: ISLAND },
  { name: "1440x900", width: 1440, height: 900 },
];
/** Chapter 3's count on claude/story-on-new-cast, the most of any (23 Dec). */
const COMICS_IN_ALL = 17;

/** Every stage won, no chest opened yet: the page at its fullest. */
const [chapter] = STORY_CHAPTERS;
const WON = buildStoryState(
  {
    stages: chapter.stages.map(({ id }) => ({
      id,
      stars: 7,
      bestSeconds: 60,
      clears: 1,
      encore: false,
    })),
    claims: chapter.stages.map(({ id }) => `stage:${id}`),
  },
  [{ chapter: chapter.id, released: true }],
  STORY_CONTENT,
  STORY_CHAPTERS,
);

/** The titles and items its four chests hold, each a button of its own. */
const PRIZES = chapter.chests.flatMap(({ reward }) => [
  ...(reward.titles ?? []),
  ...(reward.items ?? []),
]).length;

const list = (page: Page) => page.locator(".wm-comics");
/** Which of the list's edges say there is more past them. */
const fades = (page: Page) =>
  list(page).evaluate((e) => ({
    above: e.classList.contains("has-more-above"),
    below: e.classList.contains("has-more-below"),
  }));
const scrollTo = (page: Page, share: number) =>
  list(page).evaluate((e, share) => {
    e.scrollTop = (e.scrollHeight - e.clientHeight) * share;
    return e.scrollTop;
  }, share);

for (const size of SIZES)
  for (const lang of size === SIZES[0]
    ? ["en", "es", "vi", "zh-Hans", "ja", "ko"]
    : ["en", "es", "vi"])
    test(`a chapter with ${COMICS_IN_ALL} comics (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      const phone = size.width < 1000;
      const page = await browser.newPage({
        viewport: { width: size.width, height: size.height },
        isMobile: phone,
        hasTouch: phone,
      });
      const errors = await openStoryMap(page, lang, WON, {
        ...size,
        ready: () =>
          page.evaluate(
            async ([path, total]) =>
              (await import(/* @vite-ignore */ path)).listComics(total),
            ["/story-comics.ts", COMICS_IN_ALL] as const,
          ),
      });
      await page.click("[data-wm-tab='notebook']");
      await page.click("[data-wm-region='1']");
      await expect(page.locator("[data-wm-read]")).toHaveCount(COMICS_IN_ALL);
      await settle(page);

      // Each comic's button clear of the next one's.
      const reads = await page
        .locator("[data-wm-read]")
        .evaluateAll((all) =>
          all.map((e) => e.getBoundingClientRect().toJSON()),
        );
      for (let n = 1; n < reads.length; n++)
        expect(reads[n].top - reads[n - 1].bottom).toBeGreaterThanOrEqual(6);

      // The four chests whole, with room under them; the page stays put.
      const room = await page.locator(".wm-book-page").evaluate((e) => {
        const foot = (x: Element) => x.getBoundingClientRect().bottom;
        const rows = [...e.querySelectorAll(".wm-chests li, .wm-prize")];
        return {
          rows: e.querySelectorAll(".wm-chests li").length,
          under: foot(e) - Math.max(...rows.map(foot)),
          scrolls: e.scrollHeight - e.clientHeight,
        };
      });
      expect(room).toMatchObject({ rows: 4, scrolls: 0 });
      expect(room.under).toBeGreaterThanOrEqual(8);
      // Each prize's picture inside its box, which still takes a finger.
      const prizes = await page
        .locator(".wm-chests .wm-prize")
        .evaluateAll((all) =>
          all.map((box) => {
            const b = box.getBoundingClientRect(),
              p = box.firstElementChild!.getBoundingClientRect();
            return {
              size: Math.min(b.width, b.height),
              edge: Math.min(
                p.left - b.left,
                p.top - b.top,
                b.right - p.right,
                b.bottom - p.bottom,
              ),
            };
          }),
        );
      expect(prizes).toHaveLength(PRIZES);
      for (const { size, edge } of prizes) {
        expect(size).toBeGreaterThanOrEqual(44);
        expect(edge, "a prize's picture past its box").toBeGreaterThanOrEqual(
          3,
        );
      }

      await expect
        .poll(() => fades(page))
        .toEqual({
          above: false,
          below: true,
        });
      const name = `notebook-${lang}-${size.name}`;
      await snap(page, info, name);
      expect(
        await layoutProblems(page, {
          phone,
          ...(size.inset ? { inset: size.inset } : {}),
        }),
      ).toEqual([]);
      await expectMarksWhole(page, name);

      // The end of the list: its last comic whole, nothing more below.
      await scrollTo(page, 1);
      await expect
        .poll(() => fades(page))
        .toEqual({
          above: true,
          below: false,
        });
      await expect(page.locator("[data-wm-read]").last()).toBeInViewport({
        ratio: 1,
      });

      // A comic read from the middle: back at the same place.
      const place = await scrollTo(page, 0.5);
      await expect
        .poll(() => fades(page))
        .toEqual({
          above: true,
          below: true,
        });
      await snap(page, info, `${name}-middle`);
      await page.locator("[data-wm-read='more-8']").click();
      await expect(page.locator(".story-comic")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.locator(".story-comic")).toHaveCount(0);
      expect(await list(page).evaluate((e) => e.scrollTop)).toBe(place);
      await expect
        .poll(() => fades(page))
        .toEqual({
          above: true,
          below: true,
        });
      expect(errors).toEqual([]);
      await page.close();
    });
