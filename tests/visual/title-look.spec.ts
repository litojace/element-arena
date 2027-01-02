import { expect, test } from "@playwright/test";
import { expectNoFontFallback } from "./font-fallback";
import { openLobby, skipTour, snap } from "./helpers";

// A title: its letters in its tier's font
// (title-tag.ts, themes/poster/titles.css), Legendary, Mythical and Limited
// ones between two icons: in one line, in two, at the size
// over a fighter and large, in the two longest languages.
const PAGE = `/@fs${process.cwd()}/tests/visual/title-sheet-page.ts`;
/** Each tier's letters, and the limited title's (its tier is Legendary). */
const FONTS = [
  "Archivo",
  "Archivo",
  "Title Epic",
  "Title Legendary",
  "Title Mythic",
  "Title Legendary",
];

for (const lang of ["en", "vi", "es"])
  test(`titles and their icons, ${lang}`, async ({ page }, info) => {
    await page.setViewportSize({ width: 1180, height: 420 });
    await skipTour(page);
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
    const errors = await openLobby(page);
    const show = (still: boolean) =>
      page.evaluate(
        async ([at, still]) =>
          (await import(/* @vite-ignore */ at as string)).showTitles(still),
        [PAGE, still] as const,
      );
    await show(true);
    await page.evaluate(() =>
      Promise.all(
        [
          ...document.querySelectorAll<HTMLImageElement>("#title-sheet img"),
        ].map((i) => i.decode()),
      ),
    );
    const seen = await page
      .locator("#title-sheet .title-tag")
      .evaluateAll((tags) =>
        tags.map((tag) => {
          const words = tag.querySelector(":scope > span")!,
            range = document.createRange();
          range.selectNodeContents(words);
          const lines = [...range.getClientRects()].filter((r) => r.width > 1),
            [a, b] = [...tag.querySelectorAll(".title-badge")].map((i) =>
              i.getBoundingClientRect(),
            );
          return {
            words: words.textContent,
            font: getComputedStyle(words).fontFamily.split(",")[0],
            icons: a ? 2 : 0,
            air: !a
              ? null
              : Math.min(
                  Math.min(...lines.map((r) => r.left)) - a.right,
                  b.left - Math.max(...lines.map((r) => r.right)),
                ),
            level: !a
              ? null
              : Math.abs(
                  (a.top + a.bottom) / 2 -
                    (lines[0].top + lines[lines.length - 1].bottom) / 2,
                ),
            cut: tag.scrollWidth > tag.clientWidth + 1,
          };
        }),
      );
    expect(seen).toHaveLength(FONTS.length * 4);
    seen.forEach((t, i) => {
      expect(t.font.replace(/"/g, ""), `${t.words}: its font`).toBe(
        FONTS[Math.floor(i / 4)],
      );
      // (Common, Rare and Epic come first: the words alone.)
      expect(t.icons, `${t.words}: its icons`).toBe(i < 12 ? 0 : 2);
      if (t.air !== null)
        expect(t.air, `${t.words}: clear of its icons`).toBeGreaterThanOrEqual(
          2,
        );
      if (t.level !== null)
        expect(t.level, `${t.words}: icons on its middle`).toBeLessThan(2.5);
      expect(t.cut, `${t.words}: whole`).toBe(false);
    });
    await expectNoFontFallback(page, `titles-${lang}`, {
      root: "#title-sheet",
    });
    await snap(page, info, `titles-${lang}`);
    // What moves plays a few times and rests; Common and Rare never move.
    await show(false);
    const runs = await page
      .locator("#title-sheet .title-tag > span")
      .evaluateAll((words) =>
        words.map((w) => getComputedStyle(w).animationIterationCount),
      );
    expect(runs.some((r) => r.includes("infinite"))).toBe(false);
    expect(errors).toEqual([]);
  });
