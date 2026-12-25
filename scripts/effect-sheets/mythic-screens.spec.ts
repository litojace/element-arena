/** Temporary: the Mythicals' own scenes in the Wardrobe and the Shop. */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { openLobby } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";

const [ENTRANCE, VICTORY] = (process.env.WORN ?? ",").split(",");
const OUT = resolve(process.env.OUT ?? "mythic-screens");
const W = Number(process.env.WIDTH) || 667,
  H = Number(process.env.HEIGHT) || 375;
test.use({
  viewport: { width: W, height: H },
  deviceScaleFactor: 2,
  isMobile: W < 1000,
  hasTouch: W < 1000,
});
for (const skin of (
  process.env.SKINS ?? "voltkit-stormcrown,voltkit-goldmend"
).split(","))
  for (const where of ["wardrobe", "shop"])
    test(`${where} ${skin}`, async ({ page }) => {
      mkdirSync(OUT, { recursive: true });
      await page.addInitScript(
        () => ((window as any).__savedFighter = "voltkit"),
      );
      await shopServer(page, {
        looks: { voltkit: { skin, stage: 3 } },
        owned: [skin, ENTRANCE, VICTORY].filter(Boolean),
        raids: { cosmetics: [ENTRANCE, VICTORY].filter(Boolean) },
        loadout: {
          ...(ENTRANCE ? { entrance: ENTRANCE } : {}),
          ...(VICTORY ? { victory: VICTORY } : {}),
        },
      });
      await page.clock.install();
      await openLobby(page);
      await page.click(`.lobby-rail [data-lobby-action="${where}"]`);
      await page.waitForTimeout(3000);
      await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
      await page.screenshot({
        path: join(OUT, `${where}-${skin}-idle.jpg`),
        type: "jpeg",
        quality: 90,
      });
      for (const piece of ["entrance", "victory"]) {
        await page.evaluate(
          (p) =>
            document
              .querySelector<HTMLElement>(`[data-fit-play="${p}"]`)!
              .click(),
          piece,
        );
        for (let f = 1; f <= 14; f++) {
          for (let i = 0; i < 12; i++) await page.clock.runFor(200 / 12);
          await page.screenshot({
            path: join(
              OUT,
              `${where}-${skin}-${piece}-${String(f * 2).padStart(2, "0")}.jpg`,
            ),
            type: "jpeg",
            quality: 90,
            animations: "allow",
          });
        }
        await page.clock.runFor(1500);
      }
    });
