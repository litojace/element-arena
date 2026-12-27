import { test } from "@playwright/test";
import { canvasesInMemory } from "./memory-canvases";
import { fileURLToPath } from "node:url";
import { mkdirSync, writeFileSync } from "node:fs";
import { KEEPER_ART, KEEPER_ART_IDS } from "../../apps/client/src/story/keeper-art/keeper-art-table";
const SRC = fileURLToPath(new URL("../../apps/client/src/", import.meta.url));
const OUT = process.env.OUT ?? "zz-out";
for (const id of KEEPER_ART_IDS)
  test(`where ${id} differs`, async ({ page, browser }) => {
    mkdirSync(OUT, { recursive: true });
    await canvasesInMemory(page);
    await page.goto("/");
    const seen = await page.evaluate(async ({ src, id, key, rig, paint: [name, ...of] }) => {
      const load = (file: string) => import(/* @vite-ignore */ `/@fs${src}${file}.ts`);
      const [art, held, painter, { recordOf }] = await Promise.all([
        load("story/keeper-art/keeper-art"), load("boss-prepaint"), load(rig), load("story/keeper-art/art-record"),
      ]);
      const take = () => recordOf(held.takePrepainted(key, () => { throw new Error("none"); })) as { record: any; canvases: HTMLCanvasElement[] };
      held.forgetPrepainted();
      await art.withKeeperArt(id, Promise.resolve());
      const shipped = take();
      painter[name](...of);
      const painted = take();
      const px = (c: HTMLCanvasElement) => c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
      return painted.canvases.map((canvas, i) => {
        const W = canvas.width, H = canvas.height;
        const [a, b] = [px(canvas), px(shipped.canvases[i])];
        const laid = (d: Uint8ClampedArray, p: number) => (p % 4 === 3 ? d[p] : (d[p] * d[p | 3]) / 255);
        const cells = new Map<string, { n: number; worst: number; at: number[] }>();
        let far = 0;
        for (let p = 0; p < a.length; p++) {
          const l = Math.abs(laid(a, p) - laid(b, p));
          if (l <= 4) continue;
          far++;
          const q = p >> 2, x = q % W, y = Math.floor(q / W), k = `${x >> 5},${y >> 5}`;
          const c = cells.get(k) ?? { n: 0, worst: 0, at: [] };
          c.n++;
          if (l > c.worst) { c.worst = Math.round(l); c.at = [x, y, laid(a, p), laid(b, p)]; }
          cells.set(k, c);
        }
        const top = [...cells.values()].sort((p, q) => q.worst - p.worst).slice(0, 12);
        const crops = top.slice(0, 3).map(({ at: [x, y] }) => {
          const n = 96, c = document.createElement("canvas");
          c.width = n * 4 * 2 + 8; c.height = n * 4;
          const g = c.getContext("2d")!;
          g.imageSmoothingEnabled = false; g.fillStyle = "#7a8"; g.fillRect(0, 0, c.width, c.height);
          for (const [k, from] of [canvas, shipped.canvases[i]].entries()) g.drawImage(from, x - n / 2, y - n / 2, n, n, k * (n * 4 + 8), 0, n * 4, n * 4);
          return c.toDataURL("image/webp", 0.9);
        });
        return { size: [W, H], far, top, crops, frames: i ? undefined : JSON.stringify(painted.record).slice(0, 200000) };
      });
    }, { src: SRC, id, ...KEEPER_ART[id] });
    console.log("BROWSER", browser.version());
    for (const [i, s] of seen.entries()) {
      console.log(id, i, JSON.stringify({ size: s.size, far: s.far, top: s.top }));
      s.crops.forEach((u, k) => writeFileSync(`${OUT}/crop-${id}-${i}-${k}.b64`, u.split(",")[1]));
      if (s.frames) writeFileSync(`${OUT}/${id}-record.json`, s.frames);
    }
  });
