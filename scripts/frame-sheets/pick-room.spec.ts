import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pickRoomMode,
  settle,
  skipTour,
} from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { BOSS_OF } from "./account";
import { BOSS_FRAMES, OUT } from "./stage";

// The pick room's cards, the tightest row a boss frame sits in: nobody in a
// frame, then everybody in one at 1 and at 5 stars, all seven frames.
mkdirSync(OUT, { recursive: true });
const SIZES = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, inset: ISLAND },
  { name: "1440x900", width: 1440, height: 900 },
];
const ids = BOSS_FRAMES.map(([id]) => id);
const LOOKS = [
  { name: "none", frames: [], stars: 0 },
  { name: "1-star", frames: ids.slice(0, 4), stars: 1 },
  { name: "5-stars-a", frames: ids.slice(0, 4), stars: 5 },
  { name: "5-stars-b", frames: ids.slice(3), stars: 5 },
];

for (const { name, width, height, inset } of SIZES)
  for (const mode of ["teams", "ffa"])
    test(`pick room, ${mode}, at ${name}`, async ({ browser }) => {
      const phone = height < 520;
      const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: 2,
        isMobile: phone,
        hasTouch: phone,
      });
      const page = await context.newPage();
      await skipTour(page);
      await openHub(page);
      if (inset) await setInsets(page, inset);
      await page.evaluate((mode) => {
        (window as any).__room("pvp", { mode, phase: "lobby" });
      }, mode);
      await openPlayPanel(page);
      await pickRoomMode(page, mode);
      await createRoom(page);
      for (const look of LOOKS) {
        await expect
          .poll(async () => {
            await page.evaluate(
              ({ frames, stars, bossOf }) => {
                const w = window as any;
                w.__snap.players.forEach((p: any, i: number) => {
                  const frame = frames[i];
                  p.raidLook = frame ? { frame } : null;
                  p.raidClears = frame ? { [bossOf[frame]]: stars * 10 } : {};
                });
                w.__push();
              },
              {
                frames: look.frames as string[],
                stars: look.stars,
                bossOf: BOSS_OF as Record<string, string>,
              },
            );
            return page
              .locator(`.pr-portrait [data-frame-stars="${look.stars}"]`)
              .count();
          })
          .toBe(look.frames.length);
        await settle(page);
        await page.screenshot({
          path: `${OUT}/pick-${mode}-${name}-${look.name}.png`,
        });
      }
      await context.close();
    });
