// A piece on the battle's court, from the matrix that puts it there.
import type { LotlPlacement } from "../../boss-tidelotl";
import type { Affine } from "../kit/affine";

/** Turned and stretched, never slanted. */
export function laid(
  key: string,
  piece: string,
  m: Affine,
  alpha: number,
): LotlPlacement {
  const sx = Math.hypot(m[0], m[1]);
  return {
    key,
    piece,
    x: m[4],
    y: m[5],
    rot: Math.atan2(m[1], m[0]),
    sx,
    sy: (m[0] * m[3] - m[1] * m[2]) / (sx || 1),
    alpha,
  };
}
