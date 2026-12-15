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
const DROP = Number(process.env.HALO_DROP ?? 2);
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
    await wearGoldmend(page, champ, DROP);
    await openPlaza(page);
    await page.locator(".plaza-layer").focus();
    await page.evaluate(() => (window as any).__plazaPosition(1270, 1330));
    await page.waitForTimeout(2500);
    await expect.poll(() => view(page), { timeout: 15_000 }).toBe("down");
    await page.screenshot({ path: join(OUT, `${champ}-front.png`) });
    // Each walk starts on an open path (walking into the fountain stops
    // you, and a stopped fighter turns back to the camera).
    for (const [key, name, want, x, y] of [
      ["w", "back", "up", 1350, 1560],
      ["d", "side", "left", 1270, 1330],
    ] as const) {
      const goTo = () =>
        page.evaluate(
          ([x, y]) => (window as any).__plazaPosition(x, y),
          [x, y],
        );
      // A view's art is painted on its first turn (a Goldmend's back took
      // about 2.5 s): walk once until it is, then start again to shoot.
      await goTo();
      await page.waitForTimeout(1200);
      await page.keyboard.down(key);
      await expect
        .poll(
          () =>
            page.evaluate(
              (v) => !!(window as any).__plaza.P.img?.views?.get(v)?.sprite,
              want,
            ),
          { timeout: 20_000 },
        )
        .toBe(true);
      await page.keyboard.up(key);
      await goTo();
      await page.waitForTimeout(1200);
      await page.keyboard.down(key);
      await expect.poll(() => view(page), { timeout: 15_000 }).toBe(want);
      // Shoot once the view's own art is drawn (its picture or walking rig),
      // and note what the frame shows.
      await expect
        .poll(() => page.evaluate(() => (window as any).__plaza.P.shown), {
          timeout: 20_000,
        })
        .toBe(want);
      await page.waitForTimeout(1000);
      await page.screenshot({ path: join(OUT, `${champ}-${name}.png`) });
      await page.keyboard.up(key);
      await page.waitForTimeout(800);
    }
    console.log(`plaza ${champ}`);
    await context.close();
  }
});
