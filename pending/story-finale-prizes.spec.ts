import { expect, test, type Browser, type Page } from "@playwright/test";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { FINALE_T5 } from "../../packages/shared/src/story/drafts/finale";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { settle, snap } from "./helpers";
import { standIn } from "./story-four-prizes";
import { openTrail, pickStop } from "./story-trail-open";
import { ISLAND, layoutProblems } from "./ui-measure";

/*
 * The last stage's first clear gives the most of any: a title and three
 * items. All four are seen at once: on the stage's card, above PLAY and
 * with nothing to scroll, in the stage's own words
 * (story-results.spec.ts holds how the results show as many).
 * Shown on chapter 1's first stage until the finale is in the catalog.
 */
const STAGE = "c1-t1";
const LANGS: Locale[] = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
type Size = (typeof SIZES)[number];

/** Chapter 1 open, nothing played: its first stage's card has PLAY. */
const STATE = buildStoryState(
  { stages: [], claims: [] },
  [{ chapter: "c1", released: true }],
  STORY_CONTENT,
  STORY_CHAPTERS,
);

const openPage = (browser: Browser, size: Size) =>
  browser.newPage({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
  });

const problems = (page: Page, size: Size) =>
  layoutProblems(page, {
    phone: size.phone,
    inset: size.island ? ISLAND : undefined,
  });

for (const lang of LANGS)
  for (const size of SIZES) {
    test(`the last stage's card shows its four prizes (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      const page = await openPage(browser, size);
      await openTrail(page, lang, STATE, {
        inset: size.island ? ISLAND : undefined,
        ready: async () => {
          const { kind, place, goals, encore, firstClear } = FINALE_T5;
          const facts = { kind, place, goals, encore, firstClear };
          await standIn(page, STAGE, facts);
          await page.evaluate(
            async ([path, line]) =>
              (await import(/* @vite-ignore */ path)).sayWhy(line),
            [
              "/story-why-lines.ts",
              MESSAGES[lang]["story.why.finale-t5"],
            ] as const,
          );
        },
      });
      await pickStop(page, STAGE);
      await settle(page);
      const card = await page.locator(".wm-card.is-stop").evaluate((card) => {
        const box = (e: Element) => e.getBoundingClientRect();
        const prizes = [...card.querySelectorAll(".wm-prize")].map(box);
        const { left, right } = box(card);
        return {
          prizes: prizes.length,
          hidden: card.scrollHeight - card.clientHeight,
          inside: prizes.every((p) => p.left >= left && p.right <= right),
          overPlay:
            box(card.querySelector(".wm-acts")!).top -
            Math.max(...prizes.map((p) => p.bottom)),
          tap: Math.min(...prizes.flatMap((p) => [p.width, p.height])),
          tops: new Set(prizes.map((p) => Math.round(p.top + p.height / 2)))
            .size,
        };
      });
      expect(card).toMatchObject({
        prizes: 4,
        hidden: 0,
        inside: true,
        tops: 1,
      });
      expect(card.overPlay).toBeGreaterThanOrEqual(0);
      expect(card.tap).toBeGreaterThanOrEqual(44);
      expect(await problems(page, size)).toEqual([]);
      await snap(page, info, `story-last-stage-card-${lang}-${size.name}`);
      await page.close();
    });
  }
