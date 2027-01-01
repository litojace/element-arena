import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { STAGE_OPENINGS } from "../../apps/client/src/story/openings/openings";
import { expectNoFontFallback } from "./font-fallback";
import { settle, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { DOUBLE_TAP_MS } from "../../apps/client/src/story/press-guard";
import { openStageRoom } from "./story-stage-open";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

/*
 * The finale's openings (story/openings/openings.ts), each line whole in
 * the longest languages: the reply to First Tussle is the game's longest,
 * and ran past its button's edge. All are said over one room.
 */
const FINALE_OPENINGS = Object.entries(STAGE_OPENINGS).filter(([stage]) =>
  stage.startsWith("finale-"),
);
const STAGE = "c1-t1";
const STRIP = `/@fs${process.cwd()}/apps/client/src/story/openings/opening-strip.ts`;
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];

/** The words' room inside the strip's button, above and below (CSS px). */
const roomInButton = (page: Page) =>
  page.locator(".story-opening .ui-btn").evaluate((button) => {
    const words = document.createRange();
    words.selectNodeContents(button.querySelector("span") ?? button);
    const lines = [...words.getClientRects()];
    const box = button.getBoundingClientRect();
    return Math.min(
      ...lines.map((line) => line.top - box.top),
      ...lines.map((line) => box.bottom - line.bottom),
    );
  });

for (const lang of ["es", "vi"] as Locale[])
  for (const size of SIZES)
    test(`the finale's openings read whole (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      // Every line of five stages: about 40 s here, far more on CI.
      test.setTimeout(200_000);
      const page = await browser.newPage({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      const errors = await openStageRoom(page, STAGE, lang);
      if (size.island) await setInsets(page, ISLAND);
      for (const [stage, opening] of FINALE_OPENINGS) {
        await page.evaluate(
          async ([strip, opening]) => {
            const { sayOpening } = await import(/* @vite-ignore */ strip);
            void sayOpening(opening);
          },
          [STRIP, opening] as const,
        );
        const strip = page.locator(".story-opening .so-strip");
        for (const at of opening!.lines.keys()) {
          await expect(strip).toBeVisible();
          await settle(page);
          const name = `${stage}-opening-${at + 1}-${lang}-${size.name}`;
          expect(await roomInButton(page), name).toBeGreaterThanOrEqual(6);
          expect(
            await layoutProblems(page, {
              phone: size.phone,
              ...(size.island ? { inset: ISLAND } : {}),
            }),
            name,
          ).toEqual([]);
          await expectNoFontFallback(page, name, { root: ".story-opening" });
          await expectMarksWhole(page, name);
          await snap(page, info, name);
          await page.waitForTimeout(DOUBLE_TAP_MS);
          await strip.locator("[data-opening]").click();
        }
        await expect(strip).toHaveCount(0);
      }
      expect(errors).toEqual([]);
      await page.close();
    });
