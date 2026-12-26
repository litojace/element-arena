import { expect, test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { openLobby, settle } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { pieces } from "./pieces";
/** What each piece paints in its own tile, in CSS px and as a share of the tile's picture. */
test.use({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
test("tiles", async ({ page }) => {
  const all = pieces().filter((p) => p.from !== "skin");
  await page.addInitScript(() => ((window as any).__savedFighter = "voltkit"));
  await shopServer(page, { cleared: ["voltkit"], owned: all.map((p) => p.id), raids: { cosmetics: all.map((p) => p.id) }, loadout: {} } as never);
  await openLobby(page);
  await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
  await expect(page.locator(".fit-stage .shop-live-stage")).toHaveClass(/is-ready/, { timeout: 60_000 });
  await settle(page);
  const out: any[] = []; const O = process.env.OUT!; mkdirSync(O, { recursive: true });
  for (const slot of ["entrance", "victory"]) {
    await page.locator(`[data-fit-slot="${slot}"]`).click();
    for (const p of all.filter((p) => p.slot === slot)) {
      const tile = page.locator(`[data-ui-item="${p.id}"]`).first();
      await tile.scrollIntoViewIfNeeded(); await page.waitForTimeout(250);
      const m = await tile.evaluate((el) => {
        const cs = [...el.querySelectorAll("canvas")], c0 = cs[0]!, W = c0.width, H = c0.height, k = c0.offsetWidth / W;
        let n = 0, l = W, r = 0, t = H, b = 0; const seen = new Uint8Array(W * H);
        for (const c of cs) { const { data } = c.getContext("2d")!.getImageData(0, 0, W, H); for (let i = 3; i < data.length; i += 4) if (data[i]! > 40) seen[i >> 2] = 1; }
        seen.forEach((v, i) => { if (!v) return; n++; const x = i % W, y = Math.floor(i / W); l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); });
        return { box: `${Math.round(W * k)}x${Math.round(H * k)}`, w: Math.round((r - l) * k), h: Math.round((b - t) * k), area: Math.round(n * k * k) };
      });
      await tile.screenshot({ path: `${O}/${p.slot}__${p.id}.png` });
      out.push({ ...p, ...m });
    }
  }
  writeFileSync(`${O}/tiles.json`, JSON.stringify(out));
});
