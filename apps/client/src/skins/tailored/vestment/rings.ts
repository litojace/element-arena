import { alongSpine } from "../../../champion-redesign/kit";
import type { Spine } from "../../../champion-redesign/plush/materials";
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
