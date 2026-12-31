import type { Pt } from "../../../champion-redesign/kit";
import { group } from "../../../champion-redesign/kit";
import type { Kit } from "../types";
import { gloss, tile, type Porcelain } from "./porcelain";

/** One petal of a mantle: where it hangs, how it turns, how large it is. */
export interface Petal {
  at: Pt;
  turn: number;
  half: number;
  long: number;
}
/** A lotus petal hanging from (0, 0). */
export const petalShape = (half: number, long: number) =>
  `M${-half} 0Q${-half * 1.25} ${long * 0.62} 0 ${long}Q${half * 1.25} ${long * 0.62} ${half} 0Q0 ${-long * 0.16} ${-half} 0Z`;
/**
 * A row of porcelain petals, each over the edge of the next one out, laid
 * from the sides to the middle so the middle one lies on top.
 */
export const petals = (
  k: Kit,
  name: string,
  p: Porcelain,
  row: readonly Petal[],
  painted: (petal: Petal) => string,
) =>
  row
    .map((petal, i) => ({ petal, i }))
    .sort((a, b) => Math.abs(b.petal.turn) - Math.abs(a.petal.turn))
    .map(({ petal, i }) => {
      const { at, turn, half, long } = petal;
      return group(
        tile(k, `${name}${i}`, petalShape(half, long), p, {
          span: [-half, 0, half, long],
          inner:
            painted(petal) +
            gloss(
              `M${-half * 0.5} ${long * 0.14}Q${-half * 0.62} ${long * 0.4} ${-half * 0.36} ${long * 0.6}`,
              1.6,
              0.95,
            ),
          rim: 1.2,
        }),
        `translate(${at[0]} ${at[1]}) rotate(${turn})`,
      );
    })
    .join("");
