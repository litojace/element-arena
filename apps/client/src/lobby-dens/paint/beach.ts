/**
 * The Beach Hut's sea, painted over the modeled one: the swell at four
 * moments of one loop (docs/lobby-dens.md, "Painted layers"). Everything else
 * in the den is modeled (scripts/den-blender/beach).
 */
import { BEACH_SWELL, SEA_MOMENTS } from "../dens/beach";
import { smoothstep } from "../../animation/fade-curves";
import { faceLight, hump } from "../../water/waves";
import type { DenPaint } from "../paint-kit";
import { texture, type Ctx } from "../scenery";

/** How high your eye stands over the sea: more, and the swell's rows lie
 * further apart. */
const EYE = 0.16;
/** Where the sun's path lies on the water: it stands out of sight, up left of
 * the window. */
const SUN_PATH = 208;

/**
 * The sea's swell at one moment of its loop, 0..1: the game's water
 * (water/waves.ts) seen toward the horizon, fine far out and broad by the
 * sill, with the sun's gold where its faces catch it. It thins out at the
 * horizon.
 */
const swell = (moment: number) => (c: Ctx) => {
  const { x, y, w, h } = BEACH_SWELL;
  const middle = x + w / 2;
  texture(c, x, y, w, h, 0.5, (tx, ty) => {
    const d = (ty - y) / h,
      near = 1 / (d + EYE),
      u = 0.5 + ((tx - middle) / 210) * near * 0.42,
      v = 1.35 * Math.log(d + EYE),
      light = faceLight(u, v, moment),
      there = smoothstep(0.02, 0.2, d);
    // The sun's path, wider toward you.
    const path = hump(tx - SUN_PATH, 13 + d * 46) * (1 - d * 0.55);
    if (light > 0)
      return [
        232 + 23 * path,
        250 - 12 * path,
        255 - 85 * path,
        Math.min(220, light * there * (170 + 260 * path)),
      ];
    return [10, 72, 112, -light * there * 130];
  });
};

const BEACH: DenPaint = Object.fromEntries(
  Array.from({ length: SEA_MOMENTS }, (_, i) => [
    `swell-${i}`,
    { ...BEACH_SWELL, dense: 2, paint: swell(i / SEA_MOMENTS) },
  ]),
);
export default BEACH;
