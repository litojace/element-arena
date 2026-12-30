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
import { ownEveryBossFrame } from "./account";
import { OUT } from "./stage";

mkdirSync(OUT, { recursive: true });
// Frames without stars at their smallest, in rows of players:
//   ITEMS=spire-stairwell-frame npx playwright test … item-rows
// (Rankings and results draw no frames.)
const ITEMS = (process.env.ITEMS ?? "").split(",").filter(Boolean);
const phone = {
  viewport: { width: 667, height: 375 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
};

for (const id of ITEMS) {
  test(`${id}: Friends`, async ({ browser }) => {
    const context = await browser.newContext(phone);
    const page = await context.newPage();
    await ownEveryBossFrame(page, id);
    await openHub(page);
    await page.evaluate(() => void (window as any).__account.showFriends());
    await expect(page.locator(".fr-row").first()).toBeVisible();
    await settle(page);
    await page.screenshot({ path: `${OUT}/friends__${id}.png` });
    await context.close();
  });

  test(`${id}: the pick room's seats`, async ({ browser }) => {
    const context = await browser.newContext(phone);
    const page = await context.newPage();
    await skipTour(page);
    await openHub(page);
    await page.evaluate(
      () => void (window as any).__room("pvp", { mode: "ffa", phase: "lobby" }),
    );
    await openPlayPanel(page);
    await pickRoomMode(page, "ffa");
    await createRoom(page);
    const worn = page.locator(`.pr-portrait [data-cosmetic="${id}"]`);
    await expect
      .poll(async () => {
        await page.evaluate((frame) => {
          const w = window as any;
          w.__snap.players.forEach((p: any) => (p.raidLook = { frame }));
          w.__push();
        }, id);
        return worn.count();
      })
      .toBeGreaterThan(1);
    await settle(page);
    await page.screenshot({ path: `${OUT}/room__${id}.png` });
    await context.close();
  });
}
