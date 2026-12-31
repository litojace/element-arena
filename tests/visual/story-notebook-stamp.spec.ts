import { expect, test, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { openStoryMap } from "./story-trail-open";
import { ISLAND, layoutProblems, type Insets } from "./ui-measure";

/*
 * A chapter's stamp in the World Notebook, on its page and in "So far"
 * (docs/story-rewards.md, "The chapter stamp"): the Keeper's colour once the
 * Keeper is beaten, gold with a star at every star, as on the player card.
 */
type Size = { name: string; width: number; height: number; inset?: Insets };
const SIZES: Size[] = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, inset: ISLAND },
  { name: "1440x900", width: 1440, height: 900 },
];
const LOCALES = Object.keys(MESSAGES) as Locale[];
const LOOKS = ["earned", "gold"] as const;

/** Chapter 1 won, with every star and its chests or with a few stars. */
const [chapter] = STORY_CHAPTERS;
const won = (look: (typeof LOOKS)[number]) =>
  buildStoryState(
    {
      stages: chapter.stages.map(({ id }) => ({
        id,
        stars: look === "gold" ? 7 : 1,
        bestSeconds: 60,
        clears: 1,
        encore: false,
      })),
      claims: [
        ...chapter.stages.map(({ id }) => `stage:${id}`),
        ...chapter.chests
          .filter(({ stars }) => look === "gold" || stars <= 6)
          .map(({ stars }) => `chest:${chapter.id}:${stars}`),
      ],
    },
    [{ chapter: chapter.id, released: true }],
    STORY_CONTENT,
    STORY_CHAPTERS,
  );

/** The star's room: to the nearest word, and to what would cut it. */
const starRoom = (page: Page) =>
  page.locator(".wm-book-page .story-stamp").evaluate((stamp) => {
    const star = stamp.querySelector("svg")!.getBoundingClientRect();
    const page = stamp.closest(".wm-sofar, .wm-book-page")!;
    const words = [
      ...stamp.closest("section, li")!.querySelectorAll(".wm-sub, h4, p"),
    ].flatMap((e) => {
      const range = document.createRange();
      range.selectNodeContents(e);
      return [...range.getClientRects()];
    });
    const gap = (r: DOMRect) =>
      Math.max(
        r.left - star.right,
        star.left - r.right,
        r.top - star.bottom,
        star.top - r.bottom,
      );
    return {
      words: Math.min(...words.map(gap)),
      edge: star.top - page.getBoundingClientRect().top,
    };
  });

for (const size of SIZES)
  for (const lang of size === SIZES[0] ? LOCALES : (["en"] as const))
    for (const look of LOOKS)
      test(`${look} in the Notebook (${lang} at ${size.name})`, async ({
        browser,
      }, info) => {
        const phone = size.width < 1000;
        const page = await browser.newPage({
          viewport: { width: size.width, height: size.height },
          isMobile: phone,
          hasTouch: phone,
        });
        const errors = await openStoryMap(page, lang, won(look), size);
        await page.click("[data-wm-tab='notebook']");
        const stamp = page.locator(".wm-book-page .story-stamp");
        const check = async (name: string) => {
          await expect(stamp).toHaveClass(new RegExp(`is-${look}`));
          await settle(page);
          await snap(page, info, name);
          if (look === "gold") {
            const room = await starRoom(page);
            expect(room.words, "the star on the words").toBeGreaterThan(1);
            expect(room.edge, "the star cut on top").toBeGreaterThanOrEqual(0);
          }
          expect(
            await layoutProblems(page, {
              phone,
              ...(size.inset ? { inset: size.inset } : {}),
            }),
          ).toEqual([]);
          await expectMarksWhole(page, name);
        };
        // It opens on "So far" once a chapter is finished.
        await check(`stamp-sofar-${look}-${lang}-${size.name}`);
        await page.click("[data-wm-region='1']");
        await expect(page.locator(".wm-stamp-block .wm-line")).toHaveText(
          MESSAGES[lang][`storymap.book.stamp.${look}`]!,
        );
        await check(`stamp-page-${look}-${lang}-${size.name}`);
        expect(errors).toEqual([]);
        await page.close();
      });
