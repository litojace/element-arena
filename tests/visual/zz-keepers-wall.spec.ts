// Dev only: the wall views, large, on the empty Clubhouse's picture.
import { test } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
const SRC = new URL("../../apps/client/src/story/den-keepers/", import.meta.url).pathname;
const S = "/tmp/claude-0/s/315462547895/scratchpad/";
test("wall views", async ({ page }) => {
  await page.goto("/");
  const room = "data:image/png;base64," + readFileSync(S + "rooms/club.png").toString("base64");
  const url = await page.evaluate(async ([src, room]) => {
    const { snailOnWall, inkOnWall } = await import(/* @vite-ignore */ `/@fs${src}paint/on-wall.ts`);
    const im = new Image(); im.src = room; await im.decode();
    const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
    const x = c.getContext("2d")!; x.drawImage(im, 0, 0);
    // 3200 px for units -200..1800, y from -100
    const k = 1.6, at = (parts: any[], X: number, Y: number, r = 0, skip: string[] = []) => {
      const sh = document.createElement("canvas"); sh.width = c.width; sh.height = c.height; const q = sh.getContext("2d")!;
      const d = skip.length ? 0 : 7;
      if (d) { for (const p of parts) { q.save(); q.setTransform(k * .92, 0, 0, k * .92, (X + 200 + d) * k, (Y + 100 + d) * k); q.rotate(r); p.paint(q); q.restore(); } q.globalCompositeOperation = "source-in"; q.fillStyle = "rgba(24,12,20,.34)"; q.fillRect(0, 0, c.width, c.height); x.save(); x.filter = "blur(5px)"; x.drawImage(sh, 0, 0); x.restore(); }
      for (const p of parts) { if (skip.includes(p.name)) continue; x.save(); x.setTransform(k * .92, 0, 0, k * .92, (X + 200) * k, (Y + 100) * k); x.rotate(r); p.paint(x); x.restore(); } };
    at(snailOnWall(), 663, 250); at(snailOnWall(), 383, 205, 0.5);
    at(inkOnWall(), 940, 250, 0, ["wall-blink"]); at(snailOnWall(), 1410, 250, -0.6);
    return c.toDataURL("image/png");
  }, [SRC, room]);
  writeFileSync(S + "shots/wall.png", Buffer.from(url.split(",")[1], "base64"));
});
