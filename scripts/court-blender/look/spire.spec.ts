/**
 * A Spire zone's floors in a real climb, and the textures they hold: for two
 * builds side by side (side_by_side.py) and the contrast numbers
 * (contrast.py, with the floor's texture key for a court id).
 *
 *   ZONE=1 FLOORS=1,5,9 SIZES=844x390 LEVEL=high OUT=<folder> \
 *     npx playwright test --config scripts/court-blender/look/playwright.config.ts spire
 *
 * FLOORS are the floor's place in its zone, 1 to 10. STILL=1 plays it with
 * Reduce motion. AT=1480,200 stands you there first (a phone's camera follows).
 * CLIP=12 also plays the floor's pictures that many seconds on, a JPEG a tick (30 a
 * second) in <picture>-clip/.
 */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test, type Page } from "@playwright/test";
import { openHub } from "../../../tests/visual/helpers";
import {
  climb,
  hookGame,
  raiseFloors,
} from "../../../tests/visual/spire-climb";
import { saveTextures } from "./save-textures";

const ZONE = Number(process.env.ZONE ?? 1),
  OUT = resolve(process.env.OUT ?? "court-look"),
  LEVEL = process.env.LEVEL ?? "high",
  STILL = process.env.STILL === "1",
  CLIP_TICKS = Math.round(Number(process.env.CLIP ?? 0) * 30),
  AT = process.env.AT?.split(",").map(Number),
  FLOORS = (process.env.FLOORS ?? "1,5,9").split(",").map(Number),
  SIZES = (process.env.SIZES ?? "844x390").split(",");

/** The scene goes on by the clip's own clock, a picture a tick. */
async function film(page: Page, folder: string) {
  mkdirSync(folder, { recursive: true });
  for (let tick = 0; tick < CLIP_TICKS; tick++) {
    await page.evaluate((tick) => {
      const w = window as any,
        { loop } = w.__spireGame;
      if (!tick) {
        loop.sleep();
        w.__clipFrom = loop.time;
      }
      loop.step(w.__clipFrom + ((tick + 1) * 1000) / 30);
    }, tick);
    const path = join(folder, `${String(tick).padStart(4, "0")}.jpg`);
    await page.screenshot({ path, type: "jpeg", quality: 88, scale: "css" });
  }
}

for (const size of SIZES)
  for (const floor of FLOORS)
    test(`zone ${ZONE}, floor ${floor}, ${LEVEL}, ${size}`, async ({
      browser,
    }) => {
      mkdirSync(OUT, { recursive: true });
      const [width, height] = size.split("x").map(Number);
      const phone = height <= 600;
      const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: phone ? 2 : 1,
        isMobile: phone,
        hasTouch: phone,
      });
      await context.addInitScript(
        ({ level, still }) => {
          localStorage.setItem("ea-graphics", level);
          if (still) localStorage.setItem("ea-reduce-motion", "on");
        },
        { level: LEVEL, still: STILL },
      );
      const page = await context.newPage();
      await hookGame(page);
      await openHub(page);
      if (ZONE > 1) await raiseFloors(page, (ZONE - 1) * 10);
      await climb(page, floor);
      await page.waitForFunction(() => {
        const scene = (window as any).__spireGame?.scene.getScene("arena");
        return !!scene?.floorArena && scene.floorPending.size === 0;
      });
      if (AT)
        await page.evaluate(([x, y]) => {
          const w = window as any;
          Object.assign(w.__spireArena.heroes()[0], { x, y });
          w.__spireStep(0.05);
          w.__push();
        }, AT);
      await page.waitForTimeout(AT ? 2500 : 600);
      const name = `z${ZONE}-f${floor}-${size}-${LEVEL}${STILL ? "-still" : ""}${AT ? `-at-${AT.join("-")}` : ""}`;
      await page.screenshot({ path: join(OUT, `${name}.png`) });
      await saveTextures(page, "spire", OUT, LEVEL);
      if (CLIP_TICKS) await film(page, join(OUT, `${name}-clip`));
      await context.close();
    });
