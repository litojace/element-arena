import { expect, test } from "@playwright/test";
import { openLobby } from "./helpers";
test("plaza sprites: shrink-once vs per-frame", async ({ page }) => {
  test.setTimeout(200_000);
  await openLobby(page);
  const r = await page.evaluate(async (root) => {
    const { GFX } = await import(`/@fs${root}/apps/client/src/hub-art/gfx.ts`);
    const sprites: [string, any][] = [];
    for (const k of ["round", "mint", "autumn", "cherry", "apple"]) { const t = GFX.tree(k, 3); sprites.push([`canopy:${k}`, t.canopy], [`trunk:${k}`, t.trunk]); }
    sprites.push(["pine", GFX.tree("pine", 3).pine], ["bush", GFX.bush("green", 2)], ["rock", GFX.rock(4)]);
    const out: any[] = [];
    for (const scale of [1, 0.75, 0.6]) for (const [name, s] of sprites) {
      if (!s) continue;
      const W = Math.ceil(s.w * scale) + 20, H = Math.ceil(s.h * scale) + 20;
      const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!; g.imageSmoothingQuality = "high"; g.setTransform(scale, 0, 0, scale, 0, 0); return g; };
      const x = s.ax + 10.3 / scale, y = s.ay + 10.7 / scale;
      const a = mk(); a.save(); a.translate(x, y); a.drawImage(s.c, -s.ax, -s.ay, s.w, s.h); a.restore();
      const b = mk(); GFX.blit(b, s, x, y); await new Promise((r) => setTimeout(r, 300)); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W, H); b.setTransform(scale, 0, 0, scale, 0, 0); GFX.blit(b, s, x, y);
      const da = a.getImageData(0, 0, W, H).data, db = b.getImageData(0, 0, W, H).data;
      let max = 0, sum = 0, over8 = 0, n = 0;
      for (let i = 0; i < da.length; i += 4) { const d = Math.max(Math.abs(da[i] - db[i]), Math.abs(da[i + 1] - db[i + 1]), Math.abs(da[i + 2] - db[i + 2]), Math.abs(da[i + 3] - db[i + 3])); if (da[i + 3] || db[i + 3]) { n++; sum += d; if (d > 8) over8++; max = Math.max(max, d); } }
      out.push({ scale, name, max, mean: +(sum / n).toFixed(2), over8Pct: +((100 * over8) / n).toFixed(2) });
    }
    return out;
  }, process.cwd());
  console.log("DIFF " + JSON.stringify(r));
  expect(r.length).toBeGreaterThan(10);
});
