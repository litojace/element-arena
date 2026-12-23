import { test, expect } from "@playwright/test";
import { fileURLToPath } from "node:url";
import {
  KEEPER_ART,
  KEEPER_ART_IDS,
} from "../../apps/client/src/story/keeper-art/keeper-art-table";

const SRC = fileURLToPath(new URL("../../apps/client/src/", import.meta.url));

// A comic takes a Keeper's shipped picture where its raid takes the atlas it
// painted: the two are the same, in numbers and in pixels.
for (const id of KEEPER_ART_IDS)
  test(`${id}'s shipped art is what its rig paints`, async ({ page }) => {
    await page.goto("/");
    const seen = await page.evaluate(
      async ({ src, id, key, rig, paint: [name, ...of] }) => {
        const load = (file: string) =>
          import(/* @vite-ignore */ `/@fs${src}${file}.ts`);
        const [art, held, painter, { recordOf }] = await Promise.all([
          load("story/keeper-art/keeper-art"),
          load("boss-prepaint"),
          load(rig),
          load("story/keeper-art/art-record"),
        ]);
        const take = () =>
          recordOf(
            held.takePrepainted(key, () => {
              throw new Error(`nothing held for "${key}"`);
            }),
          ) as { record: unknown; canvases: HTMLCanvasElement[] };
        held.forgetPrepainted();
        await art.withKeeperArt(id, Promise.resolve());
        const shipped = take();
        painter[name](...of);
        const painted = take();
        const pixels = (canvas: HTMLCanvasElement) =>
          canvas
            .getContext("2d")!
            .getImageData(0, 0, canvas.width, canvas.height).data;
        const most = painted.canvases.map((canvas, i) => {
          const [a, b] = [pixels(canvas), pixels(shipped.canvases[i])];
          if (a.length !== b.length) return 255;
          // (As it is laid on a page: a faint pixel's colour, kept already
          // multiplied by its alpha, is a rough number.)
          const laid = (d: Uint8ClampedArray, p: number) =>
            p % 4 === 3 ? d[p] : (d[p] * d[p | 3]) / 255;
          let most = 0;
          for (let p = 0; p < a.length; p++)
            most = Math.max(most, Math.abs(laid(a, p) - laid(b, p)));
          return most;
        });
        return {
          most,
          shipped: JSON.stringify(shipped.record),
          painted: JSON.stringify(painted.record),
        };
      },
      { src: SRC, id, ...KEEPER_ART[id] },
    );
    expect(seen.shipped).toBe(seen.painted);
    // (Painting on a GPU isn't the same to the bit from run to run.)
    expect(Math.max(...seen.most)).toBeLessThanOrEqual(4);
  });
