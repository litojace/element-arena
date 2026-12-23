/**
 * The Magnet Yard behind its stop (story/comic/scenery/paint/
 * magnet-yard.ts): the rail-end fence, and the carts the magnets have flung
 * against it in heaps.
 */
import type { Ctx } from "../../../../comic/scenery/paint/brush";
import {
  footprint,
  slab,
  stormShade,
} from "../../../../comic/scenery/paint/coilworks-form";
import { COIL } from "../../../../comic/scenery/paint/coilworks-palette";
import { drawComic } from "../comic-prop";
import { artOf } from "./draw";
import type { Zone } from "./zones";

const FOOT = 478;
const POST = { every: 17, w: 5, h: 50 } as const;

export function yardFence(c: Ctx, z: Zone) {
  const x0 = z.x0 + 12,
    x1 = z.x1 - 26;
  stormShade(c, (g) => g.fillRect(x0, FOOT - 3, x1 - x0, 8), 5);
  for (let x = x0; x < x1; x += POST.every)
    slab(c, x, FOOT - POST.h, POST.w, POST.h, COIL.steelDeep, {
      line: 1.5,
      brushed: "upright",
      foot: 0.5,
    });
  for (const up of [40, 14])
    slab(c, x0 - 3, FOOT - up, x1 - x0 + 10, 5, COIL.steel, {
      line: 1.5,
      brushed: "along",
    });
  for (const [dx, wide, seed] of [
    [-92, 124, 1],
    [74, 136, 2],
  ] as const) {
    stormShade(c, (g) => footprint(g, z.x + dx, FOOT + 14, wide, 10), 5);
    drawComic(
      c,
      artOf("cartHeap", seed),
      {
        x: z.x + dx,
        y: FOOT + 12,
        k: 1,
        seed,
        haze: 0.1,
        flip: false,
      },
      wide,
      COIL.haze,
    );
  }
}
