import { alongSpine } from "../../../champion-redesign/kit";
import type { Spine } from "../../../champion-redesign/plush/materials";
import { sameOnBehind } from "../../../champion-redesign/plush/tail-behind";
import { goldRod, type Porcelain } from "./porcelain";
import { line } from "../../../champion-redesign/kit";

/** Gold rings on a tail, `count` of them, each over a band of the glaze. */
export const rings = (
  spine: Spine,
  count: number,
  ink: string,
  { glaze }: Porcelain,
) =>
  alongSpine(spine, count, [0.36, 0.86])
    .map(({ x, y, dx, dy, half }) => {
      const p = (out: number, on: number) =>
        `${(x - dy * out + dx * on).toFixed(1)} ${(y + dx * out + dy * on).toFixed(1)}`;
      const band = (on: number, wide: number) =>
        `M${p(half + wide, on)}Q${p(0, on + half * 0.5)} ${p(-half - wide, on)}`;
      return (
        line(band(-4.4, -1.6), glaze, 5, 0.85) + goldRod(band(0, 0.4), ink, 4)
      );
    })
    .join("");

/**
 * The same rings from behind, along the tail as it lies there: each ends on its
 * outline, and the band of glaze stays inside it.
 */
export const ringsBehind = (
  { own, behind }: { own: Spine; behind: Spine },
  count: number,
  ink: string,
  { glaze }: Porcelain,
) => {
  const same = sameOnBehind(own, behind),
    spots = alongSpine(behind, 121);
  /** Across the tail at a spot, `past` its edges, bowed toward the tip. */
  const across = (spot: number, past: number) => {
    const { x, y, dx, dy, half } = spots[spot]!,
      out = half + past;
    const p = (side: number, on: number) =>
      `${(x - dy * side + dx * on).toFixed(1)} ${(y + dx * side + dy * on).toFixed(1)}`;
    return `M${p(out, 0)}Q${p(0, half * 0.5)} ${p(-out, 0)}`;
  };
  /** The spot `far` units nearer the root. */
  const before = (spot: number, far: number) => {
    const { x, y } = spots[spot]!;
    let at = spot;
    while (at > 0 && Math.hypot(spots[at]!.x - x, spots[at]!.y - y) < far) at--;
    return at;
  };
  return Array.from({ length: count }, (_, i) =>
    Math.round(120 * same(0.36 + (0.5 * i) / Math.max(1, count - 1))),
  )
    .map(
      (spot) =>
        line(across(before(spot, 4.4), -2.9), glaze, 5, 0.85) +
        goldRod(across(spot, -1), ink, 4),
    )
    .join("");
};
