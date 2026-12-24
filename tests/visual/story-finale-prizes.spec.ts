import { expect, test, type Browser, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { storyWonBut } from "../helpers/story-won";
import { settle, snap } from "./helpers";
import { comicsRead } from "./story-comics-read";
import { openTrail, pickStop } from "./story-trail-open";
import { ISLAND, layoutProblems } from "./ui-measure";

/*
 * What the finale pays, on its trail. The last stage's first clear gives the
 * most of any: a title and three items, all four seen at once on the stage's
 * card, above PLAY and with nothing to scroll (story-results.spec.ts holds
 * how the results show as many). Its first star chest has the stickers of
 * someone nobody has met before the end (docs/story-stickers.md): its card
 * says nothing of them until then. Nor does the card of any stop after the
 * reveal, until that is read (world-model.ts, TrailStop.toldBy; every word
 * of the map: tests/unit/story-finale-secret.test.ts).
 */
const LAST = "finale-t5";
const FINALE = 8;
const LANGS: Locale[] = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
type Size = (typeof SIZES)[number];

async function openFinale(
  browser: Browser,
  lang: Locale,
  size: Size,
  left: readonly string[] = [],
  unread: readonly string[] = [],
) {
  const page = await browser.newPage({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
  });
  await comicsRead(page, unread);
  await openTrail(page, lang, storyWonBut(...left), {
    region: FINALE,
    inset: size.island ? ISLAND : undefined,
  });
  return page;
}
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
      const page = await openFinale(browser, lang, size, [LAST]);
      await pickStop(page, LAST);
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
      await snap(page, info, `finale-last-stage-${lang}-${size.name}`);
      await page.close();
    });
  }

for (const lang of ["vi", "es"] as const)
  for (const size of SIZES)
    for (const left of [[LAST], []]) {
      const before = left.length > 0;
      const when = before ? "before" : "after";
      test(`its first star chest ${when} the end (${lang} at ${size.name})`, async ({
        browser,
      }, info) => {
        const page = await openFinale(browser, lang, size, left);
        await page.click('[data-wm-chest="5"]');
        await settle(page);
        const card = page.locator(".wm-card.is-chest");
        await expect(card).toBeVisible();
        await expect(card.locator(".sticker-pack.is-secret")).toHaveCount(
          before ? 1 : 0,
        );
        await expect(card.locator(".sticker-pack:not(.is-secret)")).toHaveCount(
          before ? 0 : 1,
        );
        expect(await problems(page, size)).toEqual([]);
        await snap(page, info, `finale-chest-${when}-${lang}-${size.name}`);
        await page.close();
      });
    }

for (const lang of LANGS)
  for (const size of SIZES)
    test(`a stage before its time is a secret (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      const left = ["finale-t2", "finale-t3", "finale-t4", LAST];
      const page = await openFinale(browser, lang, size, left, [
        "c8.reveal",
        "c8.seed",
        "c8.shy",
        "c8.bump",
        "c8.evening",
      ]);
      const card = page.locator(".wm-card.is-stop");
      for (const stop of ["finale-t3", "c8.shy", LAST]) {
        await pickStop(page, stop);
        await expect(card).toHaveClass(/is-secret/);
        await expect(card.locator(".sticker-pack.is-secret")).toBeVisible();
        await expect(card.locator(".wm-goals, .wm-reward")).toHaveCount(0);
      }
      await settle(page);
      expect(await problems(page, size)).toEqual([]);
      await snap(page, info, `finale-secret-stage-${lang}-${size.name}`);
      await page.close();
    });
