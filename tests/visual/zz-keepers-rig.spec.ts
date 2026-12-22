// Dev only: the bosses' rigs at every facing, to draw new views from.
import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
const SRC = new URL("../../apps/client/src/story/den-keepers/", import.meta.url).pathname;
test("rig facings", async ({ page }) => {
  await page.goto("/");
  const url = await page.evaluate(async (src) => {
    const { RIGS, drawPieces } = await import(/* @vite-ignore */ `/@fs${src}paint/rigs.ts`);
    const names = Object.keys(RIGS);
    const W = 300, H = 300, c = document.createElement("canvas");
    c.width = W * 9; c.height = H * names.length;
    const x = c.getContext("2d")!;
    x.fillStyle = "#cdb795"; x.fillRect(0, 0, c.width, c.height);
    names.forEach((n, r) => {
      const rig = RIGS[n];
      for (let f = 0; f < 5; f++) {
        try { drawPieces(x, rig, rig.pieces(rig.rest(), f), W * f + 150, H * r + 260, 1.1); } catch (e) { x.fillStyle = "red"; x.fillText(String(e), W * f + 10, H * r + 20); }
      }
      for (let i = 0; i < 4; i++) {
        try { drawPieces(x, rig, rig.pieces({ ...rig.rest(), stride: i / 4 }, 2), W * (5 + i) + 150, H * r + 260, 1.1); } catch (e) {}
      }
      x.fillStyle = "#000"; x.font = "18px sans-serif"; x.fillText(n, 6, H * r + 20);
    });
    return c.toDataURL("image/png");
  }, SRC);
  writeFileSync(process.env.KEEPER_OUT + "/rigs.png", Buffer.from(url.split(",")[1], "base64"));
});
