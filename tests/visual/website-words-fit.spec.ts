import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { snap } from "./helpers";
import { SITE, openSite, siteErrors } from "./site-open";

// The website's words stay in their boxes on a phone in landscape: a
// move's name inside its panel (スパークダート ran past the edge), and the
// hero's news strip clear of the gallery's buttons.
const LANGS = ["vi", "es", "zh-Hans", "ja", "ko"] as const;

interface Move {
  name: string;
}
interface Champion {
  basic: Move;
  skills: Move[];
  ultimate: Move;
}
const moveNames = (lang: string) =>
  (
    JSON.parse(
      readFileSync(path.join(SITE, lang, "data/champions.json"), "utf8"),
    ) as Champion[]
  ).flatMap((c) => [c.basic, ...c.skills, c.ultimate].map((m) => m.name));

test.afterEach(() => expect(siteErrors()).toEqual([]));

for (const [width, height] of [
  [667, 375],
  [844, 390],
])
  for (const lang of LANGS)
    test(`website words stay in their boxes in ${lang}, ${width}x${height}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height });
      await openSite(page, `${lang}/`);
      await page.evaluate(() => document.fonts.ready);

      // Every champion's every move, set in the panel's own heading.
      const past = await page
        .locator(".move-name")
        .first()
        .evaluate((el, names) => {
          const was = el.textContent;
          // The panel's edge: the heading's own box grows with its words.
          const panel = el.closest(".move")!;
          const edge =
            panel.getBoundingClientRect().right -
            parseFloat(getComputedStyle(panel).paddingRight) +
            0.5;
          const wide = names.filter((name) => {
            el.textContent = name;
            const words = document.createRange();
            words.selectNodeContents(el);
            return words.getBoundingClientRect().right > edge;
          });
          el.textContent = was;
          return wide;
        }, moveNames(lang));
      expect(past, `${lang}: names wider than the move's panel`).toEqual([]);
    });

// The news strip ends before the gallery's buttons, the pause and the steps
// both, however long its words: "Quay tướng" ran 15 px under the pause
// button at 844 px (23 Dec 2026).
const AIR = 8;
for (const [width, height] of [
  [640, 360],
  [667, 375],
  [740, 360],
  [759, 360],
  [780, 360],
  [812, 375],
  [844, 390],
  [852, 393],
  [932, 430],
])
  for (const lang of ["en", ...LANGS])
    test(`the news strip is clear of the gallery's buttons in ${lang}, ${width}x${height}`, async ({
      page,
    }, info) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width, height });
      await openSite(page, lang === "en" ? "" : `${lang}/`);
      await page.evaluate(() => document.fonts.ready);
      const strip = await page.evaluate(() => {
        const all = (sel: string) => [
          ...document.querySelectorAll<HTMLElement>(sel),
        ];
        const tags = all(".hero .new-tag, .hero .new-list a");
        const buttons = all(".hero-nav, .hero-art > .motion");
        return {
          tags: tags.length,
          buttons: buttons.filter((b) => b.getBoundingClientRect().width)
            .length,
          // Each tag's nearest button: the air beside it or above it.
          gaps: tags.map((tag) => {
            const t = tag.getBoundingClientRect();
            const air = buttons.map((button) => {
              const b = button.getBoundingClientRect();
              return Math.max(b.left - t.right, b.top - t.bottom);
            });
            return { word: tag.textContent!.trim(), air: Math.min(...air) };
          }),
          // Words whole: inside their tag.
          cut: tags
            .filter((tag) => {
              const words = document.createRange();
              words.selectNodeContents(tag);
              const w = words.getBoundingClientRect();
              const t = tag.getBoundingClientRect();
              return (
                w.left < t.left ||
                w.right > t.right ||
                w.top < t.top ||
                w.bottom > t.bottom
              );
            })
            .map((tag) => tag.textContent!.trim()),
        };
      });
      await snap(page, info, `news-strip-${lang}-${width}x${height}`);
      expect(strip.tags, "tags in the strip").toBeGreaterThan(1);
      expect(strip.buttons, "the gallery's buttons").toBe(2);
      expect(strip.gaps.filter((g) => g.air < AIR)).toEqual([]);
      expect(strip.cut, "words cut").toEqual([]);
    });
