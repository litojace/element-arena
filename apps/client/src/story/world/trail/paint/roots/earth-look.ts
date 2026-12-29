/** How packed earth looks down here: beds, clods, and a paler lip where the
 *  light catches its top edge. The hall's banks (hall.ts), what lies on the
 *  old stair (stair-fall.ts) and what the stones stand in are all made of it. */
import { fbm, type RGB } from "../../../../comic/scenery/paint/brush";
import { ROOTS } from "../../../../comic/scenery/paint/roots-palette";
import { litAt } from "./place";

/** Its color at (x, y), `deep` under its top edge. */
export function packedEarth(x: number, y: number, deep: number): RGB {
  const beds =
    fbm(x / 210, y / 26 + fbm(x / 120, y / 50, 1915, 3) * 2, 1917, 4) - 0.5;
  const clods = fbm(x / 18, y / 13, 1919, 4) - 0.5;
  const lip = Math.exp(-deep / 9) * 0.5;
  return litAt(
    ROOTS.earth,
    ROOTS.earthLit,
    ROOTS.earthDeep,
    Math.max(-1, Math.min(1, beds * 1.6 + clods * 1.1 + lip - 0.08)),
    x,
    y,
  );
}
