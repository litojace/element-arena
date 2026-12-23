/**
 * The arm trial's four champions standing on a real court, from the front, the
 * side and the back, 2.0 as it is and both trials:
 * <OUT>/<court>-teams[-<skin>]-<cast>-<view>.png.
 *
 *   OUT=/tmp/arms npx playwright test --config scripts/champion-redesign/court/playwright.config.ts arm-trial
 */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "@playwright/test";
import { withFight } from "./arena-page";
import { ARM_TRIAL, nameOf } from "./fights";

const OUT = resolve(process.env.OUT ?? "arm-trial");
const CASTS = ["polished", "arms-down", "arms-own"] as const;
/** Late in each look (frames of 30), when the turn has settled. */
const VIEWS = { front: 25, side: 55, back: 85 };
mkdirSync(OUT, { recursive: true });

for (const fight of ARM_TRIAL)
  for (const cast of CASTS)
    test(`${nameOf(fight)} ${cast}`, async ({ browser }) => {
      await withFight(browser, fight, cast, async (page) => {
        // The fighters' art, uncropped here, loads in real time.
        await page.evaluate(() => (window as any).__tick());
        await page.waitForTimeout(4000);
        let done = 1;
        for (const [view, frame] of Object.entries(VIEWS)) {
          for (; done < frame; done++) {
            await page.evaluate(() => (window as any).__tick());
            await page.waitForTimeout(33);
          }
          await page.screenshot({
            path: join(OUT, `${nameOf(fight)}-${cast}-${view}.png`),
          });
        }
      });
    });
