/**
 * The Plaza's meadow in the dens' look: lush and drier patches as the land
 * rolls, a mottle of light and shade, blades seen at a slant. The story
 * comic's Plaza is painted with it (story/comic/scenery/paint/
 * plaza-ground.ts); the Plaza's own is modeled (docs/modeled-plaza.md).
 * Build-time only.
 */
import { clamp01, fbm, hex, mix, valueNoise, type RGB } from "./brush";

/** The meadow's greens: a park's, natural, never neon. */
const MEADOW = {
  deep: hex("#3d6a2d"),
  mid: hex("#6fa448"),
  lit: hex("#b2d070"),
  dry: hex("#9cae56"),
  /** Clover and the grass by the paths: a cooler, fresher green. */
  fresh: hex("#5f9a4c"),
};

/** The meadow's colour at a world point. */
export function meadowAt(x: number, y: number): RGB {
  // Lush and drier ground in broad patches, fresher in hollows.
  const patch = fbm(x / 430, y / 300, 21, 3);
  const hollow = fbm(x / 240, y / 170, 25, 2);
  let base = mix(MEADOW.mid, MEADOW.dry, clamp01((patch - 0.52) * 2.4));
  base = mix(base, MEADOW.fresh, clamp01((0.44 - hollow) * 2.5));
  // Light and shade in the grass: a mottle, then blades at a slant.
  const mottle = fbm(x / 60, y / 42, 22, 3) - 0.5;
  // Clumps of turf, lit on their sunward side.
  const here = fbm(x / 14, y / 10, 27, 2),
    sun = fbm((x - 3) / 14, (y - 3) / 10, 27, 2);
  const clump = (here - sun) * 1.6 + (here - 0.5) * 0.3;
  const blade = valueNoise(x / 1.6, y / 5.5, 23) - 0.5;
  const fine = valueNoise(x / 1.1, y / 1.1, 24) - 0.5;
  const light = mottle * 0.9 + clump + blade * 0.38 + fine * 0.14;
  return light > 0
    ? mix(base, MEADOW.lit, clamp01(light * 1.25))
    : mix(base, MEADOW.deep, clamp01(-light * 1.35));
}
