import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { openLobby, settle } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { OUT } from "./stage";

mkdirSync(OUT, { recursive: true });
// Frames without stars where their owner sees them, in the game on a phone:
//   ITEMS=trailblazer-frame,stonewool-frame npx playwright test … item-places
const ITEMS = (process.env.ITEMS ?? "").split(",").filter(Boolean);
const SIZE = {
  width: Number(process.env.WIDTH) || 844,
  height: Number(process.env.HEIGHT) || 390,
};

for (const id of ITEMS)
  test(`${id}: the Lobby, the player card and the Wardrobe`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: SIZE,
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage(),
      shot = (place: string) =>
        page.screenshot({ path: `${OUT}/${place}__${id}__${SIZE.width}.png` });
    await shopServer(page, {
      owned: [id],
      raids: { cosmetics: [id] },
      loadout: { frame: id },
    });
    await openLobby(page);
    await page.waitForTimeout(1200);
    await shot("lobby");
    await page.click("#account-profile");
    await expect(page.locator(".pf-card-avatar").first()).toBeVisible();
    await settle(page);
    await shot("card");
    // A second tap closes it.
    await page.click("#account-profile");
    await settle(page);
    await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
    await page.click("[data-fit-slot=frame]");
    await page.click(`.fit-grid [data-ui-item=${id}]`);
    await settle(page);
    await shot("wardrobe");
    await context.close();
  });
