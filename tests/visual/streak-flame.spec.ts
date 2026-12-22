import { expect, test } from "@playwright/test";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";

/*
 * A bounty's flame on a name in battle (BOUNTY; the server reads the
 * streak from the database: tests/integration/accounts.test.ts): from 3
 * wins in a row, "🔥4" after the name, on the plate that already shows it.
 */
for (const view of [
  { name: "667x375", width: 667, height: 375 },
  { name: "1440x900", width: 1440, height: 900 },
])
  test(`a wanted player's name carries its flame in battle (${view.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(90_000);
    const phone = view.height <= 500;
    const context = await browser.newContext({
      viewport: { width: view.width, height: view.height },
      isMobile: phone,
      hasTouch: phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      // The rival is on four wins in a row.
      const rival = await page.evaluate(() => {
        const w = window as any,
          them = w.__snap.players.find((p: any) => p.id !== "me");
        them.streak = 4;
        w.__push();
        return them.id as string;
      });
      const plate = page.locator(
        `.battle-nameplate[data-fighter="${rival}"] .player-name`,
      );
      await expect(plate).toContainText("🔥4");
      // Your own plate, no streak: no flame.
      await expect(
        page.locator('.battle-nameplate[data-fighter="me"] .player-name'),
      ).not.toContainText("🔥");
      await snap(page, info, `streak-flame-${view.name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
