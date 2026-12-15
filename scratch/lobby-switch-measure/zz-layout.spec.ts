import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";
test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
test("layout parts", async ({ page }) => {
  await openLobby(page);
  await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, { timeout: 60_000 });
  await page.waitForTimeout(3000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const r = await page.evaluate(async () => {
    const out: Record<string, number[]> = {};
    const art = document.getElementById("lobby-fighter-art")!;
    const h2 = document.getElementById("lobby-fighter-name")!;
    const svg = art.querySelector("svg")!.outerHTML;
    const flushStyle = () => getComputedStyle(document.body).color;
    const layout = (f: () => void) => { document.body.offsetWidth; f(); flushStyle(); const t = performance.now(); document.body.offsetWidth; return Math.round((performance.now() - t) * 10) / 10; };
    for (let i = 0; i < 5; i++) {
      (out.svgSwap ??= []).push(layout(() => { art.querySelector("svg")!.remove(); art.insertAdjacentHTML("afterbegin", svg); }));
      (out.nameText ??= []).push(layout(() => { h2.textContent = i % 2 ? "CINDRAKE" : "TIDEFIN"; }));
      (out.nothing ??= []).push(layout(() => {}));
      await new Promise((r) => setTimeout(r, 200));
    }
    return out;
  });
  console.log("LAYOUT", JSON.stringify(r));
});
