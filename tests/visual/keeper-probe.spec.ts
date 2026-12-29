import { test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { canvasesInMemory } from "./memory-canvases";
import { KEEPER_ART, KEEPER_ART_IDS } from "../../apps/client/src/story/keeper-art/keeper-art-table";
const SRC = fileURLToPath(new URL("../../apps/client/src/", import.meta.url));
const MODE = process.env.KA_MODE ?? "sw";
if (MODE !== "sw")
  test.use({
    launchOptions: {
      executablePath: process.env.PW_CHROMIUM,
      args: ["--use-angle=swiftshader", "--use-gl=angle", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-gpu-rasterization"],
    },
  });
for (const id of KEEPER_ART_IDS)
  for (const memory of [true, false])
    test(`${id} ${memory}`, async ({ page }) => {
      if (memory) await canvasesInMemory(page);
      await page.goto("/");
      const seen = await page.evaluate(
        async ({ src, id, key, rig, paint: [name, ...of] }) => {
          const load = (f: string) => import(/* @vite-ignore */ `/@fs${src}${f}.ts`);
          const [art, held, painter, { recordOf }] = await Promise.all([load("story/keeper-art/keeper-art"), load("boss-prepaint"), load(rig), load("story/keeper-art/art-record")]);
          const take = () => recordOf(held.takePrepainted(key, () => { throw new Error("none"); })) as any;
          held.forgetPrepainted();
          await art.withKeeperArt(id, Promise.resolve());
          const shipped = take(); painter[name](...of); const painted = take();
          const px = (c: HTMLCanvasElement) => c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
          const a = px(painted.canvases[0]), b = px(shipped.canvases[0]), W = painted.canvases[0].width;
          const laid = (d: Uint8ClampedArray, p: number) => (p % 4 === 3 ? d[p] : (d[p] * d[p | 3]) / 255);
          let far = 0, max = 0; const big: number[][] = [];
          for (let p = 0; p < a.length; p++) { const l = Math.abs(laid(a, p) - laid(b, p)); max = Math.max(max, l); if (l > 4) far++; if (l > 16 && big.length < 4000) big.push([(p >> 2) % W, Math.floor((p >> 2) / W), p % 4, Math.round(l)]); }
          return { same: JSON.stringify(shipped.record) === JSON.stringify(painted.record), max, far, n: a.length, big, record: shipped.record, png: far ? painted.canvases[0].toDataURL() : "" };
        },
        { src: SRC, id, ...KEEPER_ART[id] } as any,
      );
      console.log(MODE, id, "memory", memory, "same", seen.same, "max", seen.max.toFixed(1), "far", seen.far, "of", seen.n, "big", seen.big.length);
      if (seen.png) writeFileSync(`${process.env.KA_OUT}/${MODE}-${id}-${memory}.png`, Buffer.from(seen.png.split(",")[1], "base64"));
      seen.png = "";
      writeFileSync(`${process.env.KA_OUT}/${MODE}-${id}-${memory}.json`, JSON.stringify(seen));
    });
