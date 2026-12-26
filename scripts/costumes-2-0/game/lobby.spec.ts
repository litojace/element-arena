/** Each costume on its champion in the Lobby, at a phone's size. */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test } from "@playwright/test";
import { openLobby, settle, skipTour } from "../../../tests/visual/helpers";
import { shopServer } from "../../../tests/visual/shop-server";
import { STAGE, WORN } from "../champions";
import { championOf } from "../groups";
import { ask, cropsOf, VERSIONS } from "./versions";

const OUT = resolve(process.env.OUT ?? "costumes-2-0");
mkdirSync(OUT, { recursive: true });

for (const skin of WORN.skins)
  for (const version of VERSIONS)
    test(`lobby ${skin} ${version}`, async ({ browser }) => {
      const id = championOf(skin),
        crops = await cropsOf(browser, version);
      const context = await browser.newContext({
        viewport: { width: 844, height: 390 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      });
      const page = await context.newPage();
      page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
      await ask(page, version);
      await page.addInitScript(
        ([champion, crops]) => {
          Object.assign(window, {
            __savedFighter: champion,
            __redesign: "polished",
            __redesignCrops: crops,
          });
          localStorage.setItem("ea-graphics", "high");
        },
        [id, crops] as const,
      );
      await shopServer(page, {
        looks: { [id]: { skin, stage: STAGE } },
        owned: [skin],
      });
      await skipTour(page);
      await openLobby(page);
      await settle(page);
      // The live rig takes over from its still picture.
      await page.waitForTimeout(2500);
      await page.screenshot({
        path: join(OUT, `lobby-${skin}-${version}.png`),
        animations: "allow",
      });
      await context.close();
    });
