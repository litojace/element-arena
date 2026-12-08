// DIAGNOSTIC ONLY, never merged: how many frames CI's renderer draws in the
// 1.8 s after coming back from the Lobby to the Plaza (plaza-pets.spec.ts
// "back from the Lobby, your pet never blinks out" wants more than 10).
import { expect, test } from "@playwright/test";
import { openPlaza } from "./helpers";

const MODES = ["painted", "ink", "stay", "painted-linger"] as const;
for (const rep of [1, 2, 3])
  for (const mode of MODES)
    test(`frames after the hop: ${mode} #${rep}`, async ({ page }) => {
      test.setTimeout(120_000);
      if (mode === "ink")
        await page.route("**/lobby-dens/painted/*.ts*", (r) => r.abort());
      await page.setViewportSize({ width: 844, height: 390 });
      await openPlaza(page);
      await page.evaluate(() => {
        const w = window as any;
        w.__plazaPosition(1260, 1000);
        w.__f = [];
        const look = (t: number) => {
          const layer = document.querySelector(".plaza-layer") as HTMLElement;
          if (layer?.checkVisibility()) w.__f.push(Math.round(t));
          requestAnimationFrame(look);
        };
        requestAnimationFrame(look);
      });
      await page.waitForTimeout(2000);
      const out: string[] = [];
      for (let i = 0; i < 4; i++) {
        let imgs = -1;
        if (mode !== "stay") {
          await page.click('#hub-scenes [data-hub-scene="lobby"]');
          await expect(page.locator(".plaza-layer")).toBeHidden();
          await expect
            .poll(() => page.evaluate(() => (window as any).__plazaWorld.size))
            .toBe(0);
          if (mode === "painted-linger") await page.waitForTimeout(4000);
          imgs = await page.evaluate(
            () =>
              document.querySelectorAll("#lobby-den > svg image[href]").length,
          );
        }
        await page.evaluate(() => ((window as any).__f = []));
        if (mode !== "stay") {
          await page.click('#hub-scenes [data-hub-scene="plaza"]');
          await expect(page.locator(".plaza-layer")).toBeVisible();
        }
        await page.waitForTimeout(1800);
        const f: number[] = await page.evaluate(() => (window as any).__f);
        const gaps = f.slice(1).map((t, k) => t - f[k]);
        out.push(
          `imgs=${imgs} frames=${f.length} maxgap=${Math.max(0, ...gaps)}`,
        );
      }
      console.log(`DENFRAMES ${mode} #${rep}: ${out.join(" | ")}`);
    });
