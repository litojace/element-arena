/**
 * The Lobby with a Goldmend at Stage III and a pet, at each halo drop
 * (goldmend-fx.ts __haloFloorGap), for the owner to compare (proposal, 15 Dec):
 *
 *   CHAMPS=astrabun,sunbara OUT=/tmp/halo npx playwright test \
 *     --config scripts/mythic-fx-video/playwright.config.ts \
 *     scripts/mythic-fx-video/halo-lobby.spec.ts --trace off
 *
 * The visual harness's canned account (tests/visual/harness/fake-api.ts) is
 * given the skin, worn at Stage III, and an adopted, active pet.
 */
import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { openLobby } from "../../tests/visual/helpers";
import { wearGoldmend } from "./goldmend-account";

const CHAMPS = (
  process.env.CHAMPS ?? "astrabun,sunbara,duskveil,cindrake"
).split(",");
/** The gap between the halo's lowest tip and the feet (2 today). */
const DROPS = (process.env.GAPS ?? "2,0,-3,-6").split(",").map(Number);
const OUT = resolve(process.env.OUT ?? "halo-lobby");

test("goldmend halo drops in the Lobby", async ({ browser }) => {
  test.setTimeout(60_000 + CHAMPS.length * DROPS.length * 40_000);
  mkdirSync(OUT, { recursive: true });
  for (const champ of CHAMPS)
    for (const drop of DROPS) {
      const context = await browser.newContext({
        viewport: { width: 844, height: 390 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      await wearGoldmend(page, champ, drop);
      await openLobby(page);
      await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
        timeout: 30_000,
      });
      await page.waitForTimeout(2500);
      await page.screenshot({ path: join(OUT, `${champ}-${drop}.png`) });
      console.log(`lobby ${champ} gap ${drop}`);
      await context.close();
    }
});
