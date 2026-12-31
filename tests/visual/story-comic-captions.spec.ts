import { expect, test, type Page } from "@playwright/test";
import {
  openComic,
  showWholePage,
  shownPanels,
  stepOnce,
} from "./comic-reading";

/*
 * A caption that takes two lines takes two even ones. Chapter 3's recap in
 * Japanese left "あった。" alone on a line of its own (23 Dec 2026).
 */

/** How wide each line of the shown caption is, sentence by sentence. */
const captionLines = (page: Page) =>
  shownPanels(page)
    .locator(".sc-caption")
    .evaluate((caption) =>
      [...caption.childNodes]
        // (Between two sentences there is only a space.)
        .filter((words) => words.textContent?.trim())
        .map((words) => {
          const range = document.createRange();
          range.selectNodeContents(words);
          const widths = new Map<number, number>();
          for (const { top, width } of range.getClientRects()) {
            const line = Math.round(top);
            widths.set(line, Math.max(widths.get(line) ?? 0, width));
          }
          return [...widths.values()];
        }),
    );

for (const lang of ["ja", "zh-Hans", "ko", "vi", "es", "en"] as const)
  test(`a caption's lines are even (${lang})`, async ({ browser }) => {
    const { context, page, errors } = await openComic(
      browser,
      "ch3.opening",
      lang,
      { width: 667, height: 375, phone: true },
    );
    // What the Hum is, then what happened before this chapter.
    for (const id of ["hum-so-far", "previously"]) {
      await expect(page.locator(".story-comic")).toHaveAttribute(
        "data-page",
        id,
      );
      await showWholePage(page);
      const sentences = await captionLines(page);
      expect(sentences.length).toBeGreaterThan(0);
      for (const widths of sentences)
        expect(
          Math.min(...widths) / Math.max(...widths),
          `${id}: line widths ${widths.map(Math.round).join(", ")}`,
        ).toBeGreaterThan(0.4);
      await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
    }
    expect(errors).toEqual([]);
    await context.close();
  });
