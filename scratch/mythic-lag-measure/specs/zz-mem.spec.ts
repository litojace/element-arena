import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";
import { shopServer } from "./shop-server";
const E = process.env;
test.use(E.VP === "pc" ? { viewport: { width: 3440, height: 1440 }, deviceScaleFactor: 1 } : { viewport: { width: 844, height: 390 }, deviceScaleFactor: Number(E.DPR ?? 3), hasTouch: true, isMobile: true });
test("pixels held", async ({ page }) => {
  test.setTimeout(300_000);
  await shopServer(page, { looks: { voltkit: { skin: "voltkit-goldmend", stage: 3 }, cindrake: { skin: "cindrake-goldmend", stage: 3 }, auralynx: { skin: "auralynx-goldmend", stage: 3 } } } as any);
  await openLobby(page);
  const art = page.locator("#lobby-fighter-art");
  await expect(art).toHaveClass(/is-ready/, { timeout: 120_000 });
  await expect(art).toHaveAttribute("data-prepared", "2", { timeout: 120_000 });
  await page.waitForTimeout(1000);
  const r = await page.evaluate(() => {
    const rs = (globalThis as any).__rasters as any[];
    const live = rs.filter((r) => r.canvas && (r.canvas.width ?? 0) > 0);
    const px = live.reduce((s, r) => s + r.source.width * r.source.height, 0);
    const biggest = live.map((r) => `${r.source.width}x${r.source.height}`).sort((a, b) => { const f = (s: string) => s.split("x").reduce((p, c) => p * +c, 1); return f(b) - f(a); }).slice(0, 4);
    return { parts: live.length, mpx: +(px / 1e6).toFixed(2), mb: +((px * 4) / 1048576).toFixed(1), biggest };
  });
  console.log("MEM " + JSON.stringify({ vp: E.VP ?? "phone" + (E.DPR ?? 3), ...r }));
});
