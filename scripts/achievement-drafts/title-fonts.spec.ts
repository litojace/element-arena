import { expect, test } from "@playwright/test";
import { fontFallbacks } from "../../tests/visual/font-fallback";
import { openLobby, skipTour } from "../../tests/visual/helpers";

/** The finer letters by tier (title-fonts.css), beside today's. */
const OUT = process.env.OUT || "test-results/achievement-drafts";
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
for (const lang of ["vi", "es"])
  test(`title fonts ${lang}`, async ({ browser }) => {
    const page = await browser.newPage({
      viewport: { width: 1090, height: 250 },
      deviceScaleFactor: 3,
    });
    await skipTour(page);
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
    await openLobby(page);
    const draw = (call: string, fonts: number) =>
      page.evaluate(
        async ({ here, call, fonts }) =>
          (await import(/* @vite-ignore */ `${here}/title-fonts.ts`))[call](
            fonts,
          ),
        { here: HERE, call, fonts },
      );
    for (const [call, fonts] of [
      ["tiers", 0],
      ["tiers", 1],
      ["tiers", 2],
      ["designs", 1],
      ["designs", 2],
    ] as const) {
      await draw(call, fonts);
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${OUT}/tf-${lang}-${call}-${fonts}.png` });
      expect(await fontFallbacks(page, { root: "#title-fonts" })).toEqual([]);
    }
    await page.close();
  });
