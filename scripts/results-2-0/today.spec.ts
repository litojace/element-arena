/** Each end as the game shows it today, at 852×393, scale 2. */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { ENDS, SIZE, playOut, settled } from "./ends";

const OUT = resolve(process.env.OUT ?? "results-2-0-shots/today");
const only = (process.env.ENDS ?? "").split(",").filter(Boolean);

for (const end of ENDS.filter((e) => !only.length || only.includes(e.name)))
  test(end.name, async ({ browser }) => {
    mkdirSync(OUT, { recursive: true });
    const context = await browser.newContext({
      viewport: SIZE,
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await playOut(page, end);
      await settled(page);
      await page.screenshot({ path: `${OUT}/${end.name}.png` });
      const scroll = page
        .locator("#arena-overlay :is(.panel-scroll, .rc-body)")
        .first();
      const more = await scroll.evaluate((el) => {
        const hidden = el.scrollHeight - el.clientHeight;
        el.scrollTop = hidden;
        return hidden;
      });
      if (more > 4) await page.screenshot({ path: `${OUT}/${end.name}-2.png` });
      console.log(
        `${end.name}: ${more}px under the fold, errors ${errors.length}`,
      );
    } finally {
      await context.close();
    }
  });
