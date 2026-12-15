import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";
test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
test("warm", async ({ page }) => {
  page.on("console", (m) => m.text().startsWith("DBG") && console.log(m.text()));
  await openLobby(page);
  await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, { timeout: 60_000 });
  await page.waitForTimeout(4000);
  for (const s of [1, 1, -1]) {
    const r = await page.evaluate(async (s) => {
      const art = document.getElementById("lobby-fighter-art")!;
      (document.querySelector(`[data-lobby-step="${s}"]`) as HTMLElement).click();
      const a = [art.className, art.dataset.previewChampion, art.dataset.previewItem];
      await new Promise((r) => requestAnimationFrame(r));
      const b = art.className;
      return [a, b];
    }, s);
    console.log("DBG step", JSON.stringify(r));
    await page.waitForTimeout(4000);
  }
});
