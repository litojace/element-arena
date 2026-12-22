import { expect, test } from "@playwright/test";
import { openLobby, settle, skipTour } from "./helpers";
const OUT = process.env.KEEPER_OUT!;
const ALL = [
  "tidewyrm",
  "emberwing",
  "grumblecrag",
  "storm-twins",
  "gloomshade",
  "somnara",
  "prismatail",
];
for (const den of (process.env.KEEPER_DENS ?? "club,roof,space").split(","))
  test(`zoom ${den}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 4,
    });
    const page = await context.newPage();
    page.on("pageerror", (e) => console.log("ERR", e.message));
    await skipTour(page);
    await page.addInitScript(
      ([den, all]) => {
        (window as any).__dens = { den, owned: ["cabin", "roof", "space"] };
        (window as any).__keepers = { friends: all, away: [] };
      },
      [den, ALL] as const,
    );
    await openLobby(page);
    await expect(page.locator(".dk")).toHaveCount(7);
    await settle(page);
    await page.waitForTimeout(600);
    await page.screenshot({
      path: `${OUT}/z-${den}.png`,
      clip: { x: 125, y: 48, width: 440, height: 115 },
    });
    for (const id of ALL) {
      await page.locator(`.dk[data-keeper="${id}"]`).tap();
      await page.waitForTimeout(260);
      if (den === "club")
        await page.screenshot({
          path: `${OUT}/t-${id}.png`,
          clip: { x: 125, y: 10, width: 440, height: 150 },
        });
    }
    await context.close();
  });
