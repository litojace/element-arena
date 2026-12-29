/** Flour lying about after a day's work, on whatever is flat. */
import {
  fbm,
  texture,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Area, Pen } from "./materials";
import type { Surface } from "./surfaces";

/** Flour is the whitest thing there is: the lamps' yellow and the floor's shade
 *  hardly stay on it. */
export const FLOUR_ON_FUR = {
  ...{ share: 0.95, by: [1.3, 1.3, 1.32] },
} as const satisfies Surface["spared"];
export const FLOUR_LYING = {
  ...{ share: 0.8, by: [1.03, 1.01, 1.04] },
} as const satisfies Surface["spared"];

/** A thin film: `much` 0 to 1, thicker near `round` (a sack), if any. */
export function dustWithFlour(
  c: Pen,
  area: Area,
  much: number,
  seed: number,
  round?: { x: number; y: number; reach: number },
) {
  texture(c, area.x, area.y, area.w, area.h, 0.9, (x, y) => {
    const near = round
      ? Math.max(
          0,
          1 - Math.hypot(x - round.x, (y - round.y) * 1.5) / round.reach,
        )
      : 0;
    const patch = fbm(x / 60, y / 34, seed, 4) - 0.52 + much * 0.2 + near * 0.5;
    const speck = fbm(x / 2.2, y / 2.2, seed + 3, 2);
    const k = Math.min(1, Math.max(0, patch * 3.4)) * (0.55 + speck * 0.6);
    return [255, 251, 243, Math.min(0.92, k * (0.4 + much)) * 255];
  });
}
