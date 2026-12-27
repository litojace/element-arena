/**
 * The last slide of "You can't outrun this one": Pyranda on the dock with its
 * line out, the Quillpup beside it. Only a player's own screen shows their
 * line, so here Pyranda is the page's own player, who casts with the game's
 * own key; no fish bites. Stills go to OUT/stills/outrun-dock/.
 *
 *   npx playwright test --config scripts/instagram/newcomer/playwright.config.ts --trace off
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { PLAZA_DOCK } from "../../../packages/shared/src/plaza";
import { step } from "../../app-store/preview/film";
import { FPS, OUT, PART } from "../reels-2-0/plan";
import {
  everybodyReady,
  gather,
  openThePlaza,
  stopTheClock,
} from "../reels-2-0/plaza-page";
import type { PlazaScene } from "../reels-2-0/plaza-scene";
import { QUILLPUP } from "./outrun-scenes";

const SCENE: PlazaScene = {
  seconds: 7,
  warm: 1,
  tod: 0.42,
  seed: 3,
  clearSky: true,
  noReeds: true,
  me: "pyranda",
  look: { over: [2050, 1400] },
  people: [],
};
const VIEW = { x: 2050, y: 1385, zoom: 1.7 };
/** Every so many frames is kept. */
const KEEP = 4;

test("outrun-dock", async ({ browser }) => {
  test.setTimeout(900_000);
  const { page, context } = await openThePlaza(browser, SCENE);
  try {
    await gather(page, SCENE);
    await everybodyReady(page, ["pyranda"]);
    await page.evaluate(
      ({ pet, stand }) => {
        const w = window as any;
        w.__plazaWorld.updateProfile("local", { pet });
        w.__plazaBiteAfter = 600_000;
        w.__plazaBiteHold = true;
        w.__plazaPosition(stand.x, stand.y);
      },
      { pet: QUILLPUP, stand: PLAZA_DOCK.stand },
    );
    await stopTheClock(page, SCENE);
    const folder = `${OUT}/stills/outrun-dock`;
    mkdirSync(folder, { recursive: true });
    for (let f = -SCENE.warm * FPS; f < SCENE.seconds * FPS; f++) {
      // Into fishing first, then the cast.
      if (f === -24 || f === 3) await page.keyboard.press("e");
      await page.evaluate((v) => {
        const w = window as any;
        w.__plazaLook = [v.x, v.y];
        w.__plazaZoomMul = v.zoom / w.__plaza.fishingMode.fz;
      }, VIEW);
      await step(page);
      if (f >= 0 && f % KEEP === 0)
        await page.screenshot({
          path: `${folder}/${String(f).padStart(4, "0")}.png`,
          clip: PART,
          animations: "allow",
        });
    }
  } finally {
    await context.close();
  }
});
