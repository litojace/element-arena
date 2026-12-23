import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pickRoomMode,
  settle,
} from "../../tests/visual/helpers";
import { ownEveryBossFrame } from "./account";
import { CHOSEN, LEVELS, OUT } from "./stage";

mkdirSync(OUT, { recursive: true });
const SIZE = { width: 667, height: 375 };
const phone = {
  viewport: SIZE,
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
};
const shot = (page: Page, name: string) =>
  page.screenshot({ path: `${OUT}/${name}.png` });

for (const [frame] of CHOSEN) {
  test(`${frame}: the fitting room and Friends`, async ({ browser }) => {
    const context = await browser.newContext(phone);
    const page = await context.newPage();
    await ownEveryBossFrame(page, frame);
    await openHub(page);
    await page.evaluate(() => void (window as any).__account.showWardrobe());
    await page.click("[data-fit-slot=frame]");
    await page.click(`.fit-grid [data-ui-item=${frame}]`);
    for (const stars of LEVELS) {
      await page.click(`[data-fit-stars="${stars}"]`);
      await settle(page);
      await shot(page, `fitting-${frame}-${stars}`);
    }
    await page.locator(".fit-room .ui-close").click();
    await page.evaluate(() => void (window as any).__account.showFriends());
    await expect(page.locator(".fr-row").first()).toBeVisible();
    await settle(page);
    await shot(page, `friends-${frame}`);
    await context.close();
  });

  test(`${frame}: the player card`, async ({ browser }) => {
    const context = await browser.newContext(phone);
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      (window as any).__accountPatch = { ownedTitles: [] };
    });
    await ownEveryBossFrame(page, frame);
    await openHub(page);
    await page.evaluate(() => (window as any).__account.showProfile());
    await expect(
      page.locator(".pf-card-avatar").first(),
      errors.join("\n"),
    ).toBeVisible();
    await settle(page);
    await shot(page, `card-${frame}`);
    await context.close();
  });

  test(`${frame}: a raid party's room`, async ({ browser }) => {
    const context = await browser.newContext(phone);
    const page = await context.newPage();
    await ownEveryBossFrame(page, frame);
    await openHub(page);
    await page.evaluate((frame) => {
      const w = window as any;
      const boss: Record<string, string> = {
        conqueror: "grumblecrag",
        reef: "tidewyrm",
        crescent: "gloomshade",
        moonglass: "somnara",
        "stained-glass": "prismatail",
        "brazier-frame": "emberwing",
        "conductor-frame": "storm-twins",
      };
      w.__room("raid", { mode: "ffa", phase: "lobby", boss: "prismatail" });
      w.__snap.phase = "lobby";
      w.__snap.players = w.__snap.players.filter((p: any) => !p.raidBoss);
      w.__snap.players.forEach((p: any, i: number) => {
        p.raidLook = { frame };
        p.raidClears = { [boss[frame]]: 50 - i * 10 };
      });
    }, frame);
    await openPlayPanel(page);
    await pickRoomMode(page, "duel");
    await createRoom(page);
    await expect
      .poll(async () => {
        await page.evaluate(() => (window as any).__push());
        return page.locator("body").getAttribute("class");
      })
      .toContain("lobby-active");
    await expect(
      page.locator(".pick-room .player-avatar").first(),
    ).toBeVisible();
    await settle(page);
    await shot(page, `room-${frame}`);
    await context.close();
  });
}
