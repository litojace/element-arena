import { expect, test, type Page } from "@playwright/test";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { CHAPTER_5_IN_THE_DARK } from "../../apps/client/src/story/comic/chapters/chapter-5-dark";
import { openComic } from "./comic-reading";

/**
 * Chapter 5's black page is its lettered sounds and nothing else. In full
 * motion the first hum drifts off before the second; with Reduce motion both
 * stay, and the second was once lettered on top of the first (23 Dec).
 */
const DARK: Comic = {
  id: "test.ch5-dark",
  place: { after: "c5-t8" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [CHAPTER_5_IN_THE_DARK],
};
const SIZES = [
  { width: 667, height: 375, phone: true },
  { width: 852, height: 393, phone: true },
  { width: 1440, height: 900, phone: false },
];
/** Each two of the page's sounds in sight whose letters meet. */
const meeting = (page: Page) =>
  page.evaluate(() => {
    const seen = [
      ...document.querySelectorAll<HTMLElement>(
        ".story-comic .sc-page.is-current .sc-sound",
      ),
    ]
      .filter((sound) => Number(getComputedStyle(sound).opacity) > 0)
      .map((sound) => {
        const letters = document.createRange();
        letters.selectNodeContents(sound);
        return {
          words: sound.textContent,
          box: letters.getBoundingClientRect(),
        };
      });
    const met = seen.flatMap((a, i) =>
      seen
        .slice(i + 1)
        .filter(
          (b) =>
            a.box.left < b.box.right &&
            b.box.left < a.box.right &&
            a.box.top < b.box.bottom &&
            b.box.top < a.box.bottom,
        )
        .map((b) => `${a.words} on ${b.words}`),
    );
    return { count: seen.length, met };
  });

for (const size of SIZES)
  test(`chapter 5's hums in the dark stand clear of each other with Reduce motion, ${size.width}x${size.height}`, async ({
    browser,
  }) => {
    const { page, context } = await openComic(browser, DARK, "en", size, {
      saved: { "ea-reduce-motion": "on" },
    });
    // The note, then a hum, then the second at 3.2 s.
    await expect
      .poll(async () => (await meeting(page)).count, { timeout: 30_000 })
      .toBe(3);
    if (process.env.VISUAL_SHOTS)
      await page.screenshot({
        path: `${process.env.VISUAL_SHOTS}/ch5-dark-${size.width}.png`,
      });
    expect((await meeting(page)).met).toEqual([]);
    await context.close();
  });
