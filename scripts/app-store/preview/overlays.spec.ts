/**
 * Draws the previews' words (overlays.ts) for each device as PNGs the edit
 * lays over the footage: app-preview/overlays/<device>/<name>.png, the
 * captions and wordmark with a transparent ground, the end card whole,
 * and boxes.json: where each caption and the wordmark is drawn, in the
 * filmed page's CSS pixels, so ultimates' names keep clear of them
 * (callout-room.ts).
 * Every word must be in the theme's own fonts (font-fallback.ts).
 *
 *   npx playwright test --config scripts/app-store/preview/playwright.config.ts overlays.spec.ts
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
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
    // Output pixels to the filmed page's CSS pixels.
    const toCss = device.viewport.width / device.out.width;
    const boxes: Record<
      string,
      { x: number; y: number; w: number; h: number }
    > = {};
    const draw = async (name: string, html: string, transparent: boolean) => {
      await page.setContent(html);
      await page.evaluate(() => document.fonts.ready);
      await assertNoFontFallback(page, `${device.name} ${name}`);
      await page.screenshot({
        path: `${dir}/${name}.png`,
        omitBackground: transparent,
      });
      if (!transparent) return;
      // Everything drawn: the union of the page's boxes.
      const b = await page.evaluate(() => {
        let x0 = Infinity,
          y0 = Infinity,
          x1 = -Infinity,
          y1 = -Infinity;
        for (const el of document.body.querySelectorAll("*")) {
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height) continue;
          x0 = Math.min(x0, r.left);
          y0 = Math.min(y0, r.top);
          x1 = Math.max(x1, r.right);
          y1 = Math.max(y1, r.bottom);
        }
        return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
      });
      boxes[name] = {
        x: +(b.x * toCss).toFixed(1),
        y: +(b.y * toCss).toFixed(1),
        w: +(b.w * toCss).toFixed(1),
        h: +(b.h * toCss).toFixed(1),
      };
    };
    for (const c of CAPTIONS) await draw(c.name, captionPage(size, c), true);
    await draw("wordmark", wordmarkPage(size), true);
    await draw("end", endCardPage(size), false);
    writeFileSync(`${dir}/boxes.json`, JSON.stringify(boxes, null, 2));
    await context.close();
  });
