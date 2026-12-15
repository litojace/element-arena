import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";
for (const [name, w, h] of [["667x375", 667, 375], ["844x390", 844, 390], ["852x393", 852, 393], ["1280x720", 1280, 720]] as const)
  test(`shot ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await openLobby(page);
    const art = page.locator("#lobby-fighter-art");
    await expect(art).toHaveClass(/is-ready/, { timeout: 60_000 });
    await page.waitForTimeout(2500);
    await page.click('[data-lobby-step="1"]');
    await expect(art).toHaveClass(/is-ready/);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${process.env.SHOTS}/lobby-next-${name}.png` });
    await page.click('[data-lobby-step="-1"]');
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${process.env.SHOTS}/lobby-back-${name}.png` });
  });
