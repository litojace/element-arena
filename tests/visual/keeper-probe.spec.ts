import { test } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { canvasesInMemory } from "./memory-canvases";
import { KEEPER_ART } from "../../apps/client/src/story/keeper-art/keeper-art-table";
const SRC = fileURLToPath(new URL("../../apps/client/src/", import.meta.url));
const id = "cragmuffRaid";
test("where it differs", async ({ page }) => {
  await canvasesInMemory(page);
  await page.goto("/");
  const seen = await page.evaluate(
    async ({ src, id, key, rig, paint: [name, ...of] }) => {
      const load = (f: string) => import(/* @vite-ignore */ `/@fs${src}${f}.ts`);
      const [art, held, painter, { recordOf }] = await Promise.all([load("story/keeper-art/keeper-art"), load("boss-prepaint"), load(rig), load("story/keeper-art/art-record")]);
      const take = () => recordOf(held.takePrepainted(key, () => { throw new Error("none"); })) as any;
      held.forgetPrepainted();
      await art.withKeeperArt(id, Promise.resolve());
      const shipped = take(); painter[name](...of); const painted = take();
      const A = painted.canvases[0] as HTMLCanvasElement, B = shipped.canvases[0] as HTMLCanvasElement;
      const px = (c: HTMLCanvasElement) => c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
      const a = px(A), b = px(B), W = A.width;
      const laid = (d: Uint8ClampedArray, p: number) => (p % 4 === 3 ? d[p] : (d[p] * d[p | 3]) / 255);
      // Pixels apart, and the 64 px tiles they are in.
      const hot = new Map<string, { over4: number; over16: number; max: number; box: number[] }>();
      for (let i = 0; i < a.length; i += 4) {
        let l = 0;
        for (let k = 0; k < 4; k++) l = Math.max(l, Math.abs(laid(a, i + k) - laid(b, i + k)));
        if (l <= 4) continue;
        const x = (i >> 2) % W, y = Math.floor((i >> 2) / W), t = `${x >> 6},${y >> 6}`;
        const h = hot.get(t) ?? { over4: 0, over16: 0, max: 0, box: [x, y, x, y] };
        h.over4++; if (l > 16) h.over16++; h.max = Math.max(h.max, Math.round(l));
        h.box = [Math.min(h.box[0], x), Math.min(h.box[1], y), Math.max(h.box[2], x), Math.max(h.box[3], y)];
        hot.set(t, h);
      }
      const tiles = [...hot].map(([t, h]) => ({ t, ...h }));
      const crops = tiles.sort((p, q) => q.over16 - p.over16).slice(0, 8).map(({ box: [x0, y0, x1, y1] }) => {
        const c = document.createElement("canvas"), x = Math.max(0, x0 - 40), y = Math.max(0, y0 - 40);
        c.width = Math.min(200, x1 - x + 40); c.height = Math.min(200, y1 - y + 40);
        c.getContext("2d")!.drawImage(A, -x, -y);
        return { x, y, w: c.width, h: c.height, png: c.toDataURL().split(",")[1] };
      });
      return { tiles, crops };
    },
    { src: SRC, id, ...KEEPER_ART[id] } as any,
  );
  console.log("TILES " + JSON.stringify(seen.tiles));
  for (const [i, { png, ...at }] of seen.crops.entries()) {
    console.log(`CROP ${i} ${JSON.stringify(at)}`);
    for (let p = 0; p < png.length; p += 3000) console.log(`PNG ${i} ${png.slice(p, p + 3000)}`);
  }
});
