/** Each costume where a player meets it outside a match: its tile and the stage
 * in the Shop, and the Wardrobe. As the game draws it. */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test, type Page } from "@playwright/test";
import {
  openLobby,
  openWardrobe,
  settle,
  skipTour,
} from "../../../tests/visual/helpers";
import { shopServer } from "../../../tests/visual/shop-server";
import { COSTUMED, costumeOf } from "../champions";

const OUT = resolve(process.env.OUT ?? "costumes-2-0");
mkdirSync(OUT, { recursive: true });
const SIZES = [
  { width: 667, height: 375, phone: true },
  { width: 844, height: 390, phone: true },
  { width: 1440, height: 900, phone: false },
];
/** How long the live rig takes to stand where its still picture was. */
const LIVE_RIG = 2500;

for (const { width, height, phone } of SIZES)
  for (const id of COSTUMED)
    test(`screens ${id} ${width}x${height}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: 2,
        isMobile: phone,
        hasTouch: phone,
      });
      const page = await context.newPage();
      page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
      const skin = costumeOf(id);
      const shot = async (screen: string) => {
        await settle(page);
        await page.waitForTimeout(LIVE_RIG);
        await page.screenshot({
          path: join(OUT, `${screen}-${id}-${width}x${height}.png`),
          animations: "allow",
        });
      };
      await open(page, id, skin, []);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await page.click('[data-ui-section="skins"]');
      await page.click(`[data-fit-fighter="${id}"]`);
      await page.locator(`[data-ui-item="${skin}"]`).scrollIntoViewIfNeeded();
      await page.click(`[data-ui-item="${skin}"]`);
      await shot("shop");
      await open(page, id, skin, [skin]);
      await openWardrobe(page);
      await page.click(`[data-fit-fighter="${id}"]`);
      await page.click('[data-fit-slot="champion"]');
      await shot("wardrobe");
      await context.close();
    });

/** The Lobby of a player who owns these skins, the champion chosen. */
async function open(page: Page, id: string, skin: string, owned: string[]) {
  await page.addInitScript((champion) => {
    Object.assign(window, { __savedFighter: champion });
    localStorage.setItem("ea-graphics", "high");
  }, id);
  await shopServer(page, {
    owned,
    looks: owned.length ? { [id]: { skin, stage: 3 } } : {},
  });
  await skipTour(page);
  await openLobby(page);
}
