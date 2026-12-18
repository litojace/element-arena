/**
 * Draws the previews' words (overlays.ts) for each device as PNGs the edit
 * lays over the footage: app-preview/overlays/<device>/<name>.png, the
 * captions and wordmark with a transparent ground, the end card whole.
 * Every word must be in the theme's own fonts (font-fallback.ts).
 *
 *   npx playwright test --config scripts/app-store/preview/playwright.config.ts overlays.spec.ts
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { assertNoFontFallback } from "../../../tests/visual/font-fallback";
import { OUT, PREVIEW_DEVICES } from "./devices";
import { CAPTIONS, captionPage, endCardPage, wordmarkPage } from "./overlays";

for (const device of PREVIEW_DEVICES)
  test(`overlays ${device.name}`, async ({ browser }) => {
    const size = {
      device: device.name,
      ...device.out,
      // The safe inset in output pixels: the iPhone's side inset, scaled.
      inset: device.inset.left * (device.out.width / device.viewport.width),
    };
    const context = await browser.newContext({ viewport: device.out });
    const page = await context.newPage();
    const dir = `${OUT}/overlays/${device.name}`;
    mkdirSync(dir, { recursive: true });
    const draw = async (name: string, html: string, transparent: boolean) => {
      await page.setContent(html);
      await page.evaluate(() => document.fonts.ready);
      await assertNoFontFallback(page, `${device.name} ${name}`);
      await page.screenshot({
        path: `${dir}/${name}.png`,
        omitBackground: transparent,
      });
    };
    for (const c of CAPTIONS) await draw(c.name, captionPage(size, c), true);
    await draw("wordmark", wordmarkPage(size), true);
    await draw("end", endCardPage(size), false);
    await context.close();
  });
