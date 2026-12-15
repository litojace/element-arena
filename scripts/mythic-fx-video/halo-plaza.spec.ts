/**
 * A Goldmend at Stage III in the Plaza, from the front (standing), behind
 * (walking up) and the side (walking right), for review of its halo (owner,
 * 15 Dec: it stood edge-on beside a fighter facing the camera):
 *
 *   CHAMPS=astrabun OUT=/tmp/plaza npx playwright test \
 *     --config scripts/mythic-fx-video/playwright.config.ts \
 *     scripts/mythic-fx-video/halo-plaza.spec.ts --trace off
 */
import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { openPlaza } from "../../tests/visual/helpers";
import { wearGoldmend } from "./goldmend-account";

const CHAMPS = (
  process.env.CHAMPS ?? "astrabun,sunbara,duskveil,cindrake"
).split(",");
const STYLE = process.env.HALO_STYLE ?? "gold";
const OUT = resolve(process.env.OUT ?? "halo-plaza");
const view = (page: import("@playwright/test").Page) =>
  page.evaluate(() => (window as any).__plaza.P.view as string);

test("goldmend halo in the Plaza", async ({ browser }) => {
  test.setTimeout(60_000 + CHAMPS.length * 90_000);
  mkdirSync(OUT, { recursive: true });
  for (const champ of CHAMPS) {
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await wearGoldmend(page, champ, STYLE);
    await openPlaza(page);
    await page.locator(".plaza-layer").focus();
    await page.evaluate(() => (window as any).__plazaPosition(1270, 1330));
    await page.waitForTimeout(2500);
    await expect.poll(() => view(page), { timeout: 15_000 }).toBe("down");
    await page.screenshot({ path: join(OUT, `${champ}-front.png`) });
    for (const [key, name, want] of [
      ["w", "back", "up"],
      ["d", "side", "left"],
    ] as const) {
      await page.keyboard.down(key);
      await expect.poll(() => view(page), { timeout: 15_000 }).toBe(want);
      await page.waitForTimeout(300);
      await page.screenshot({ path: join(OUT, `${champ}-${name}.png`) });
      await page.keyboard.up(key);
      await page.waitForTimeout(800);
    }
    console.log(`plaza ${champ}`);
    await context.close();
  }
});
