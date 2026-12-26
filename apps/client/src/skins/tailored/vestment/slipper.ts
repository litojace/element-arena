import { flat } from "../../../champion-redesign/kit";
import type { Kit } from "../types";
import { gloss, tile, type Porcelain } from "./porcelain";

/** A porcelain slipper with a glazed toe, under the hem of a robe. */
export const slipper = (
  k: Kit,
  name: string,
  x: number,
  ware: Porcelain,
  half = 16,
) => {
  const y = 177.4,
    w = half + 1;
  return tile(
    k,
    name,
    `M${x - half * 0.72} 154Q${x - w} 161 ${x - w} 168.6Q${x - w + 0.4} ${y} ${x} ${y}Q${x + w - 0.4} ${y} ${x + w} 168.6Q${x + w} 161 ${x + half * 0.72} 154Z`,
    ware,
    {
      span: [x - half, 160, x + half * 0.7, 176],
      rim: 1.2,
      inner:
        flat(
          `M${x - 9} ${y + 2}Q${x - 8} 171 ${x} 170Q${x + 8} 171 ${x + 9} ${y + 2}Z`,
          ware.glaze,
          0.9,
        ) + gloss(`M${x - 11} 170Q${x - 11} 166.6 ${x - 8} 165.4`, 1.6),
    },
  );
};
