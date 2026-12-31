import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { expectClearance } from "./clearance";
import { expectNoFontFallback } from "./font-fallback";
import { settle } from "./helpers";
import { stackedTouches } from "./stacked-lines";
import { HOME, SITE, openSite, siteErrors } from "./site-open";

// The website in six languages (apps/site/tools/site-i18n.ts,
// docs/website.md "Six languages"): each language's page reads in its own
// fonts with no fallback, its Vietnamese headings keep room for their
// marks, the select screen speaks its language, it fits a phone, and a
// first visit from a phone in that language lands on it.
const LANGS = ["vi", "es", "zh-Hans", "ja", "ko"] as const;
const SECTIONS = ["#top", "#champions", "#play", "#shop", "#mobile"];

const data = (lang: string) =>
  JSON.parse(
    readFileSync(path.join(SITE, lang, "data/champions.json"), "utf8"),
  );

async function eachSection(page: Page, look: (name: string) => Promise<void>) {
  for (const sel of SECTIONS) {
    await page.evaluate(
      (s) => document.querySelector(s)!.scrollIntoView({ block: "start" }),
      sel,
    );
    await settle(page);
    await look(sel);
  }
}

test.describe("website languages", () => {
  test.afterEach(() => expect(siteErrors()).toEqual([]));

  for (const lang of LANGS)
    for (const [w, h] of [
      [667, 375],
      [390, 844],
    ])
      test(`${lang} reads whole and fits, ${w}x${h}`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.setViewportSize({ width: w, height: h });
        await openSite(page, `${lang}/`);
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        // The select screen shows the first champion in this language.
        await expect(page.locator("#champ-role")).toHaveText(
          data(lang)[0].role,
        );
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
        ).toBeLessThanOrEqual(0);
        await eachSection(page, async (sel) => {
          await expectNoFontFallback(page, `${lang} ${sel} ${w}x${h}`);
          await expectClearance(page, `${lang}-${sel.slice(1)}-${w}x${h}`);
        });
        await expect(
          page.locator(`.foot-langs [data-lang="${lang}"]`),
        ).toHaveAttribute("aria-current", "true");
      });

  // A Vietnamese capital with two marks (Ấ, Ổ) rises about 1.2 em over its
  // baseline; at the page's 0.9 a heading's second line touched its first
  // (CLAUDE.md, rule 6). Every heading that wraps keeps that pitch.
  for (const [w, h] of [
    [667, 375],
    [390, 844],
  ])
    test(`vi headings that wrap keep room for their marks, ${w}x${h}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: w, height: h });
      await openSite(page, "vi/");
      await page.evaluate(() => document.fonts.ready);
      const tight = await page.evaluate(() =>
        [...document.querySelectorAll("h1, h2, h3")]
          .filter((el) => el.getClientRects().length > 0)
          .map((el) => {
            const s = getComputedStyle(el);
            const size = parseFloat(s.fontSize);
            const pitch = parseFloat(s.lineHeight);
            const lines = Math.round(el.getBoundingClientRect().height / pitch);
            return {
              text: el.textContent!.trim().slice(0, 40),
              lines,
              ratio: +(pitch / size).toFixed(2),
            };
          })
          .filter((x) => x.lines > 1 && x.ratio < 1.18),
      );
      expect(tight).toEqual([]);
    });

  // Stacked heading lines never touch, accents included, in every language
  // (rule 6; lead, 18 Dec: Spanish "GÁNALES" ran into "ELIGE" above it).
  for (const [w, h] of [
    [390, 844],
    [667, 375],
    [844, 390],
    [852, 393],
    [1440, 900],
  ])
    test(`stacked heading lines never touch, every language, ${w}x${h}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: w, height: h });
      const touches: Record<string, string[]> = {};
      for (const lang of ["", ...LANGS]) {
        await openSite(page, lang ? `${lang}/` : "");
        await page.evaluate(() => document.fonts.ready);
        const found = await stackedTouches(page);
        if (found.length)
          touches[lang || "en"] = [
            ...new Set(
              found.map((t) => `${t.heading}: ${t.upper} over ${t.lower}`),
            ),
          ];
      }
      expect(touches).toEqual({});
    });

  // Labels in narrow boxes, on the tabs that have them: Japanese keeps a katakana word
  // whole (word-break: auto-phrase), so a den's name ran out of its pick and
  // the Plaza's numbers made the page scroll sideways; the Weekend Cup's
  // title ran under the bar beside it in every language (31 Dec).
  for (const [w, h] of [
    [390, 844],
    [667, 375],
    [844, 390],
    [1440, 900],
  ])
    test(`the Cup, Plaza and dens labels stay in their boxes, every language, ${w}x${h}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: w, height: h });
      const spills: string[] = [];
      for (const lang of ["", ...LANGS]) {
        await openSite(page, lang ? `${lang}/` : "");
        await page.evaluate(() => document.fonts.ready);
        for (const id of ["cup", "plaza", "dens"]) {
          await page.locator(`#tab-${id}`).click();
          await expect(page.locator(`#${id}`)).toBeVisible();
          const found = await page.locator(`#${id}`).evaluate((panel) => {
            const out = [
              ...panel.querySelectorAll<HTMLElement>(
                ".plaza-pick span, .plaza-facts span, .cup-rows span",
              ),
            ]
              .filter((el) => el.scrollWidth > el.clientWidth + 1)
              .map((el) => el.textContent!);
            const wide = document.documentElement.scrollWidth - innerWidth;
            return wide > 0 ? [...out, `page ${wide}px too wide`] : out;
          });
          spills.push(...found.map((t) => `${lang || "en"} ${id}: ${t}`));
        }
      }
      expect(spills).toEqual([]);
    });

  // Korean's overflow-wrap once squeezed the "NEW" sticker into a column of
  // letters, and the Chinese hero title broke inside a word ("操\n作").
  for (const [w, h] of [
    [667, 375],
    [844, 390],
    [390, 844],
  ])
    test(`CJK hero: one-line sticker, the title breaks at its stops, ${w}x${h}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: w, height: h });
      for (const lang of ["zh-Hans", "ja", "ko"]) {
        await openSite(page, `${lang}/`);
        await page.evaluate(() => document.fonts.ready);
        const tag = await page.locator(".new-tag").evaluate((el) => {
          const s = getComputedStyle(el);
          const inner =
            el.clientHeight -
            parseFloat(s.paddingTop) -
            parseFloat(s.paddingBottom);
          return Math.round(inner / parseFloat(s.lineHeight));
        });
        expect(tag, `${lang} .new-tag lines`).toBe(1);
      }
      await openSite(page, "zh-Hans/");
      await page.evaluate(() => document.fonts.ready);
      // The character before each line break is a stop or a comma.
      const breaks = await page.locator(".hero h1").evaluate((h1) => {
        const text = h1.textContent!;
        const node = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
        const tops: [string, number][] = [];
        for (let n = node.nextNode(); n; n = node.nextNode())
          for (let i = 0; i < n.textContent!.length; i++) {
            const r = document.createRange();
            r.setStart(n, i);
            r.setEnd(n, i + 1);
            const box = r.getBoundingClientRect();
            if (box.width) tops.push([n.textContent![i], Math.round(box.top)]);
          }
        const before: string[] = [];
        for (let i = 1; i < tops.length; i++)
          if (tops[i][1] > tops[i - 1][1] + 4) before.push(tops[i - 1][0]);
        return { text, before };
      });
      for (const c of breaks.before)
        expect("。，！？、 ", `${breaks.text}: breaks after "${c}"`).toContain(
          c,
        );
    });

  test("a first visit from a phone in Vietnamese lands on Vietnamese", async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: "vi-VN" });
    const page = await context.newPage();
    await openSite(page);
    await page.waitForURL(`${HOME}vi/`);
    await expect(page.locator("html")).toHaveAttribute("lang", "vi");
    await context.close();
  });

  test("a language the reader picks is kept; English stays English", async ({
    browser,
  }) => {
    const context = await browser.newContext({ locale: "ko-KR" });
    const page = await context.newPage();
    await openSite(page, "es/");
    // A shared link to a language opens it, whatever the phone's language.
    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await page.locator('.foot-langs [data-lang="en"]').click();
    await page.waitForURL(HOME);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    // Back on the English page later: the pick holds over the phone's Korean.
    await openSite(page);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    expect(new URL(page.url()).pathname).toBe("/");
    await context.close();
  });
});
