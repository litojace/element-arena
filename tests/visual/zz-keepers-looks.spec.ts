import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
test("looks", async ({ page }) => {
  page.on("pageerror", (e) => console.log("ERR", e.message));
  await page.goto("/");
  const out = await page.evaluate(async (dir) => {
    const L = await import(/* @vite-ignore */ `/@fs${dir}/looks.ts`), R = await import(/* @vite-ignore */ `/@fs${dir}/rigs.ts`);
    const c = document.createElement("canvas"), S = 1.7, cw = 190, ch = 170; c.width = 8 * cw * S; c.height = 7 * ch * S;
    const x = c.getContext("2d")!; x.fillStyle = "#c9b48f"; x.fillRect(0, 0, c.width, c.height);
    const log: string[] = [];
    Object.entries(L.LOOKS).forEach(([id, f]: any, r) => {
      const parts = f();
      const cell = (i: number, list: any[], label: string) => {
        const ox = (i * cw + cw / 2) * S, oy = (r * ch + ch - 25) * S;
        x.strokeStyle = "#0004"; x.strokeRect(ox - 60 * S, oy - 115 * S, 120 * S, 115 * S);
        x.fillStyle = "#000"; x.font = "18px sans-serif"; x.fillText(label, ox - 80 * S, oy + 20 * S);
        for (const p of list) try { R.drawPieces(x, p.rig, p.pieces(), ox + p.x * S, oy + p.y * S, p.k * S); } catch (e) { log.push(id + " " + p.name + " " + (e as Error).message); }
      };
      cell(0, parts.filter((p: any) => !/blink|tap/.test(p.name)), id);
      cell(1, parts.filter((p: any) => !/tap/.test(p.name)), "blink");
      cell(2, parts.filter((p: any) => !/blink/.test(p.name)), "tap");
      parts.slice(0, 5).forEach((p: any, i: number) => cell(3 + i, [p], p.name));
    });
    return { url: c.toDataURL(), log };
  }, process.cwd() + "/apps/client/src/lobby-dens/keepers/paint");
  console.log(out.log.join("\n"));
  writeFileSync(process.env.KEEPER_OUT + "/looks.png", Buffer.from(out.url.split(",")[1], "base64"));
});
