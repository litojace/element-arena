import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { openLobby, settle } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { OUT } from "./stage";

mkdirSync(OUT, { recursive: true });
// Frames without stars where their owner sees them, in the game on a phone:
//   ITEMS=trailblazer-frame,stonewool-frame npx playwright test … item-places
// Each is worn in turn by someone who owns them all. SLOT=aura (entrance,
// victory) shows other things to wear; LOCALE=vi another language.
const ITEMS = (process.env.ITEMS ?? "").split(",").filter(Boolean);
const SLOT = process.env.SLOT ?? "frame";
/** An entrance or a victory plays over the whole panel when it is picked. */
const PLAYS_MS = ["entrance", "victory"].includes(SLOT) ? 7000 : 0;
const LOCALE = process.env.LOCALE ?? "en";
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
        page.screenshot({
          path: `${OUT}/${place}__${id}__${SIZE.width}-${LOCALE}.png`,
        });
    await shopServer(page, {
      owned: ITEMS,
      raids: { cosmetics: ITEMS },
      loadout: { [SLOT]: id },
    });
    await page.addInitScript(
      (locale) => localStorage.setItem("ea-locale", locale),
      LOCALE,
    );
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
    await page.click(`[data-fit-slot=${SLOT}]`);
    await page.click(`.fit-grid [data-ui-item=${id}]`);
    await page.waitForTimeout(PLAYS_MS);
    await settle(page);
    await shot("wardrobe");
    await context.close();
  });
