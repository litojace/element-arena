import { expect, test } from "@playwright/test";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import { expectNoFontFallback } from "./font-fallback";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";

/*
 * A chapter's last comic page (apps/client/src/story/next-chapter.ts), in the
 * comic's own reader at the smallest phone: the chapter to come, named while
 * it is open to the player and "Coming soon" while it isn't.
 */
test.use({
  viewport: { width: 667, height: 375 },
  isMobile: true,
  hasTouch: true,
});
for (const { id: lang } of LOCALES)
  for (const open of [true, false])
    test(`the end card, ${open ? "open" : "coming soon"} (${lang})`, async ({
      page,
    }, info) => {
      await skipTour(page);
      await page.addInitScript((l) => {
        localStorage.setItem("ea-locale", l);
        localStorage.setItem("ea-reduce-motion", "on");
      }, lang);
      const errors = await openLobby(page);
      await page.evaluate(
        async ([path, open]) =>
          (await import(/* @vite-ignore */ path)).openEndCard(3, open),
        ["/story-end-card.ts", open] as const,
      );
      const caption = page.locator(".story-comic .sc-caption");
      const soon = MESSAGES[lang]["storymap.locked.soon"];
      // By its title, or by its region's name in a build without it.
      const words: Record<string, string> = MESSAGES[lang];
      await expect(caption).toContainText(
        words["story.ch3.title"] ?? words["storymap.region.3"]!,
      );
      if (open) await expect(caption).not.toContainText(soon);
      else await expect(caption).toContainText(soon);
      await settle(page);
      const name = `end-card-${open ? "open" : "soon"}-${lang}`;
      await snap(page, info, name);
      // On one line, whole.
      const lines = await caption.evaluate((e) => {
        const range = document.createRange();
        range.selectNodeContents(e);
        return new Set(
          [...range.getClientRects()].map((r) => Math.round(r.top)),
        ).size;
      });
      expect(lines).toBe(1);
      await expectNoFontFallback(page, name);
      await expectMarksWhole(page, name);
      expect(errors).toEqual([]);
    });
