import { test } from "@playwright/test";
import { openLobby } from "../../tests/visual/helpers";

/** Today's Journey and Lobby, to set the drafts beside. */
const OUT = process.env.OUT || "test-results/achievement-drafts";
test.use({ viewport: { width: 667, height: 375 } });
test("today", async ({ page }) => {
  await page.goto("/?lang=vi");
  await openLobby(page);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${OUT}/today-lobby.png` });
  await page.click("#lobby-journey");
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/today-journey.png` });
});
