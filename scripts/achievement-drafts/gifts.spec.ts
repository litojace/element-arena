import { test } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";

/** The four gifts' sketches, in the real Lobby and Profile. */
const OUT = process.env.OUT || "test-results/achievement-drafts";
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
test("gifts", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 852, height: 393 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript(() => localStorage.setItem("ea-locale", "vi"));
  await openLobby(page);
  await page.waitForTimeout(800);
  for (const which of ["podium", "belt", "hall"]) {
    await page.evaluate(
      async ({ here, which }) => {
        const g = await import(/* @vite-ignore */ `${here}/gifts.ts`);
        g.wearInLobby(which);
      },
      { here: HERE, which },
    );
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/gift-${which}.png` });
  }
  await page.click("#account-profile");
  await page.locator(".pf-card-title").first().waitFor();
  await page.waitForTimeout(900);
  await page.evaluate(
    async (here) =>
      (await import(/* @vite-ignore */ `${here}/gifts.ts`)).frameInProfile(),
    HERE,
  );
  await page.waitForTimeout(200);
  await page.screenshot({ path: `${OUT}/gift-frame.png` });
  await context.close();
});
