import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
test("rigs", async ({ page }) => {
  test.setTimeout(240000);
  page.on("pageerror", (e) => console.log("ERR", e.message));
  await page.goto("/");
  const out = await page.evaluate(async (src) => {
    const m = await import(/* @vite-ignore */ `/@fs${src}`);
    const c = document.createElement("canvas"); c.width = 8 * 300; c.height = 3 * 320;
    const ctx = c.getContext("2d")!; ctx.fillStyle = "#c9b48f"; ctx.fillRect(0, 0, c.width, c.height);
    const log: string[] = [];
    Object.keys(m.RIGS).forEach((n, i) => {
      const rig = m.RIGS[n];
      [0, 1, 2].forEach((f, r) => {
        try {
          const ps = rig.pieces(rig.rest(), f);
          if (r === 1) log.push(n + ": " + ps.map((p: any) => p.key + "=" + p.piece + (p.glow ? "*" : "")).join(" "));
          m.drawPieces(ctx, rig, ps, i * 300 + 150, r * 320 + 290, 1);
        } catch (e) { log.push(n + " FAIL " + (e as Error).message); }
      });
    });
    return { url: c.toDataURL("image/png"), log };
  }, process.cwd() + "/apps/client/src/lobby-dens/keepers/paint/rigs.ts");
  console.log(out.log.join("\n"));
  writeFileSync(process.env.KEEPER_OUT + "/rigs.png", Buffer.from(out.url.split(",")[1], "base64"));
});
