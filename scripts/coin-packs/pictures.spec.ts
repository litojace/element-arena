import { test, expect } from "@playwright/test";
import { openLobby, settle } from "../../tests/visual/helpers";
import { founderServer } from "../../tests/visual/founder-fakes";
import { sellCoins } from "../../tests/visual/coin-fakes";
import { shopServer } from "../../tests/visual/shop-server";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
const OUT = process.env.OUT!;
const SIZES = [
  [667, 375, 0],
  [844, 390, 0],
  [852, 393, 1],
  [1440, 900, 0],
] as const;
for (const dir of (process.env.DIRS ?? "a,b").split(","))
  for (const lang of (process.env.LANGS ?? "en").split(","))
    for (const [w, h, isl] of SIZES)
      test(`${dir} ${lang} ${w}`, async ({ browser }) => {
        const c = await browser.newContext({
          viewport: { width: w, height: h },
          deviceScaleFactor: 2,
          isMobile: h < 500,
          hasTouch: h < 500,
        });
        const page = await c.newPage();
        await page.addInitScript(
          ([d, l]) => {
            (window as any).__packArt = d;
            localStorage.setItem("ea-locale", l);
          },
          [dir, lang],
        );
        await sellCoins(page, { guest: !!process.env.GUEST });
        await founderServer(page);
        await shopServer(page, {});
        await openLobby(page);
        if (isl) await setInsets(page, ISLAND);
        await page.click('.lobby-rail [data-lobby-action="shop"]');
        const shelf = page.locator(".coin-shelf");
        await expect(shelf).toBeVisible();
        await settle(page);
        const n = `${dir}-${lang}-${w}x${h}`;
        await page.screenshot({ path: `${OUT}/${n}-top.png` });
        await shelf.evaluate((e) => e.scrollIntoView({ block: "start" }));
        await settle(page);
        await page.screenshot({ path: `${OUT}/${n}-shelf.png` });
        await shelf
          .locator("li")
          .last()
          .evaluate((e) => e.scrollIntoView({ block: "end" }));
        await settle(page);
        await page.screenshot({ path: `${OUT}/${n}-shelf-end.png` });
        await c.close();
      });
/** Each pack's tile as a phone shows it, 4x, for a look at every small mark. */
if (process.env.ZOOM)
  for (const dir of ["a", "b"])
    test(`zoom ${dir}`, async ({ browser }) => {
      const c = await browser.newContext({
        viewport: { width: 667, height: 375 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      });
      const page = await c.newPage();
      await page.addInitScript((d) => {
        (window as any).__packArt = d;
      }, dir);
      await sellCoins(page);
      await founderServer(page);
      await shopServer(page, {});
      await openLobby(page);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      const tiles = page.locator(".coin-pack");
      await expect(tiles).toHaveCount(5);
      for (let i = 0; i < 5; i++)
        await tiles.nth(i).screenshot({ path: `${OUT}/zoom-${dir}-${i}.png` });
      await c.close();
    });
