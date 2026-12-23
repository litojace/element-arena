/**
 * The Shallows' road: Driftdock's boardwalk, planks laid across and
 * bleached down the middle where feet go, and past `causewayX` the Idol
 * Causeway, cut stone with weed in its joints.
 */
import {
  clamp01,
  fbm,
  hash01,
  mix,
  tone,
  valueNoise,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { SHALLOWS } from "../../../../comic/scenery/paint/shallows-palette";
import { barnacle } from "../../../../comic/scenery/paint/shallows-wood";
import type { RoadLook } from "../trail-road";

const PLANK = 15;
const SLAB = 46;

/** One plank's wood at `s` across the road, `x` along it. */
function planksAt(s: number, x: number, y: number): RGB {
  const n = Math.floor(x / PLANK);
  const into = x - n * PLANK;
  const streak = fbm(into / 2.6 + n * 7, y / 24, 92, 3) - 0.5;
  let col = tone(
    mix(SHALLOWS.wood, SHALLOWS.woodLit, 0.3 + hash01(n, 3) * 0.4),
    streak * 0.42 + (hash01(n, 4) - 0.5) * 0.2,
  );
  col = tone(col, clamp01(0.7 - Math.abs(s)) * 0.24);
  const damp = fbm(x / 190, y / 40, 93, 3);
  col = mix(col, SHALLOWS.woodShade, clamp01((damp - 0.55) * 3.2) * 0.4);
  if (into < 1.5) return tone(SHALLOWS.woodDeep, 0.12);
  if (into < 3.4) col = tone(col, 0.18);
  // Two rows of nails, over the beams they lie on.
  const nail = Math.hypot(into - PLANK * 0.55, (Math.abs(s) - 0.74) * 34);
  return nail < 1.3 ? SHALLOWS.woodDeep : col;
}

/** The causeway's stone: two courses of slabs, wet and weedy at its edges. */
function slabsAt(s: number, x: number, y: number): RGB {
  const row = s < 0 ? 0 : 1;
  const at = x + row * SLAB * 0.45 + (fbm(y / 14, row, 611, 2) - 0.5) * 4;
  const n = Math.floor(at / SLAB);
  const into = at - n * SLAB;
  let col = tone(
    SHALLOWS.ruin,
    0.1 +
      (hash01(n, row + 7) - 0.5) * 0.22 +
      (fbm(x / 13, y / 8, 612, 3) - 0.5) * 0.36 +
      clamp01(0.6 - Math.abs(s)) * 0.14,
  );
  const weed = clamp01((Math.abs(s) - 0.55) * 2) * fbm(x / 11, y / 6, 613, 3);
  col = mix(col, SHALLOWS.weed, clamp01(weed * 2.2 - 0.5));
  if (into < 1.8 || Math.abs(s) < 0.05)
    return mix(tone(SHALLOWS.ruinShade, -0.3), SHALLOWS.moss, 0.25);
  return into < 4 ? tone(col, 0.14) : col;
}

export const shallowsRoad = (causewayX: number): RoadLook => ({
  base: SHALLOWS.wood,
  shade: SHALLOWS.woodDeep,
  // Sawn ends and cut stone: straighter than a worn track's edge.
  wear: 3,
  side: {
    deep: 9,
    colours: [
      { from: 0, colour: tone(SHALLOWS.woodShade, -0.1) },
      { from: causewayX, colour: SHALLOWS.ruinShade },
    ],
  },
  at(s, x, y) {
    const col = x < causewayX ? planksAt(s, x, y) : slabsAt(s, x, y);
    return tone(col, (valueNoise(x / 1.6, y / 1.6, 614) - 0.5) * 0.12);
  },
  litter: (c, x, y, size) => {
    if (size > 3) barnacle(c, x, y, size * 0.4);
  },
});
