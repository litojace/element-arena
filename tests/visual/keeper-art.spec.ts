import { test, expect } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { canvasesInMemory } from "./memory-canvases";
import {
  KEEPER_ART,
  KEEPER_ART_IDS,
} from "../../apps/client/src/story/keeper-art/keeper-art-table";

/**
 * How far the shipped picture may be from a painting made here, in levels of
 * 255. The one that ships was painted by one Chromium, and each smooths a
 * shape's edge its own way: CI's (141) paints the same drawing up to 9
 * levels off, 38 of its 7.1 million numbers more than 4 (measured 24 Dec
 * 2026, in memory: a GPU, as CI's emulated one, smooths a line's edge in four
 * steps, and Snoozaku's outlines came out up to 170 off, 27 Dec). A drawing
 * that changed is far off, or a little off in many places. Tried on
 * Cragmuff's, each fails here: a thin line drawn 0.2 px thinner (1 number in
 * 7,000 past 4), and one stone tone 6 levels redder (1 in 600).
 */
const EDGE = { furthest: 16, over: 4, share: 1 / 50_000 };

const SRC = fileURLToPath(new URL("../../apps/client/src/", import.meta.url));

// A comic takes a Keeper's shipped picture where its raid takes the atlas it
// painted: the two are the same, in numbers and in pixels.
for (const id of KEEPER_ART_IDS)
  test(`${id}'s shipped art is what its rig paints`, async ({ page }) => {
    await canvasesInMemory(page);
    await page.goto("/");
    const seen = await page.evaluate(
      async ({ src, id, boss, key, rig, paint: [name, ...of], over }) => {
        const load = (file: string) =>
          import(/* @vite-ignore */ `/@fs${src}${file}.ts`);
        const [art, held, painter, { recordOf }, cast] = await Promise.all([
          load("story/keeper-art/keeper-art"),
          load("boss-prepaint"),
          load(rig),
          load("story/keeper-art/art-record"),
          load("boss-redesign/registry"),
        ]);
        cast.useBossRedesign(boss, null); // The shipped art is the classic's.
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
        const off = painted.canvases.map((canvas, i) => {
          const [a, b] = [pixels(canvas), pixels(shipped.canvases[i])];
          if (a.length !== b.length) return { furthest: 255, share: 1 };
          // (As it is laid on a page: a faint pixel's colour, kept already
          // multiplied by its alpha, is a rough number.)
          const laid = (d: Uint8ClampedArray, p: number) =>
            p % 4 === 3 ? d[p] : (d[p] * d[p | 3]) / 255;
          let furthest = 0,
            far = 0;
          for (let p = 0; p < a.length; p++) {
            const levels = Math.abs(laid(a, p) - laid(b, p));
            furthest = Math.max(furthest, levels);
            if (levels > over) far++;
          }
          return { furthest, share: far / a.length };
        });
        return {
          off,
          shipped: JSON.stringify(shipped.record),
          painted: JSON.stringify(painted.record),
        };
      },
      { src: SRC, id, over: EDGE.over, ...KEEPER_ART[id] },
    );
    expect(seen.shipped).toBe(seen.painted);
    for (const [i, { furthest, share }] of seen.off.entries()) {
      const which = `${id}'s picture ${i}`;
      expect(furthest, `${which}: levels off`).toBeLessThanOrEqual(
        EDGE.furthest,
      );
      expect(share, `${which}: share far off`).toBeLessThanOrEqual(EDGE.share);
    }
  });
