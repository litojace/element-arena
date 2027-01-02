import { test } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";

/** Ranks as it is today, for the "before" picture. */
const OUT = process.env.OUT || "test-results/ranking-drafts";
test("today", async ({ page }) => {
  await page.setViewportSize({ width: 667, height: 375 });
  await skipTour(page);
  await page.addInitScript(() => localStorage.setItem("ea-locale", "vi"));
  await openLobby(page);
  await page.click('.lobby-rail [data-lobby-action="ranks"]');
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/today-667-road.png` });
  await page.click('[data-ui-scope="everyone"]');
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/today-667-everyone.png` });
  console.log(
    await page.evaluate(() =>
      document.querySelector(".ranks-panel")?.outerHTML.slice(0, 1500),
    ),
  );
});
