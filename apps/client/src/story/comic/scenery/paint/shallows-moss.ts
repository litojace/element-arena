/** Moss as the Shallows' old stone wears it, near enough to see its edge. */
import { clamp01, fbm, mix, type RGB } from "./brush";
import { SHALLOWS } from "./shallows-palette";

/** `col` with moss grown over it in the hollows, gone to nothing at its edge. */
export function mossed(
  col: RGB,
  x: number,
  y: number,
  seed: number,
  most: number,
) {
  const grown =
    fbm(x, y, seed, 4) + (fbm(x * 9, y * 6, seed + 1, 2) - 0.5) * 0.22;
  return mix(col, SHALLOWS.moss, clamp01((grown - 0.55) * 5) * most);
}
