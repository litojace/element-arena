import { flat, group, line, type Pt } from "../../../champion-redesign/kit";
import type { Kit } from "../types";
import { petalShape } from "./petals";
import { gloss, tile, type Porcelain } from "./porcelain";

/**
 * Porcelain feathers behind a champion's own wing, from its joint: how each
 * turns from hanging straight down, and how long the longest is.
 */
export interface Fringe {
  joint: Pt;
  turns: readonly number[];
  long: number;
  half?: number;
}
export const fringe = (
  k: Kit,
  name: string,
  ware: Porcelain,
  { joint: [x, y], turns, long: longest, half = 7 }: Fringe,
) =>
  turns
    .map((turn, i) => {
      const long =
        longest *
        (0.84 + 0.16 * Math.sin((Math.PI * i) / Math.max(1, turns.length - 1)));
      return group(
        tile(k, `${name}${i}`, petalShape(half, long), ware, {
          span: [-half, 0, half, long],
          rim: 1.2,
          inner:
            flat(
              `M${-half} ${long * 0.74}Q0 ${long * 0.66} ${half} ${long * 0.74}V${long}H${-half}Z`,
              ware.glaze,
              0.9,
            ) +
            line(`M0 4V${long * 0.86}`, ware.pool, 1.1, 0.6) +
            gloss(`M${-half * 0.5} ${long * 0.4}V${long * 0.66}`, 1.3),
        }),
        `translate(${x} ${y}) rotate(${turn})`,
      );
    })
    .join("");
