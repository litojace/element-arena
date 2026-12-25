import { flat, group } from "../../../champion-redesign/kit";
import { lit } from "../glow";
import type { Kit } from "../types";
import { goldwork, type Porcelain } from "./porcelain";

/** A cut stone lit from inside, in its gold setting. */
export const stone = (
  k: Kit,
  name: string,
  ware: Porcelain,
  [x, y]: readonly [number, number],
  r: number,
) =>
  group(
    goldwork(
      k,
      `${name}g`,
      `M0 ${-r - 2.4}L${r + 1.8} 0L0 ${r + 2.4}L${-r - 1.8} 0Z`,
      [-r, -r, r, r],
    ) +
      lit(
        flat(
          `M0 ${-r}L${r * 0.8} 0L0 ${r}L${-r * 0.8} 0Z`,
          k.linear(
            name,
            [-r * 0.6, -r, r * 0.6, r],
            [
              [0, "#ffffff"],
              [0.4, ware.light],
              [1, ware.glaze],
            ],
          ),
        ),
        ware.light,
      ),
    `translate(${x} ${y})`,
  );
