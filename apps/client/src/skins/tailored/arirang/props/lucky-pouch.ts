import {
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import { clothFill, type Fabric } from "../../fabric";
import type { Kit } from "../../types";
import { goldLeaf } from "../chima";
import { plumBlossom } from "./plum";

/**
 * A round pouch (bokjumeoni) given to children at the new year with a coin or
 * roasted beans in it: gathered at the neck, a blossom worked on its belly,
 * hung by a knotted cord with two tassels.
 */
export interface LuckyPouch {
  at: Pt;
  size: number;
  cloth: Fabric;
  gold: { lit: string; base: string; deep: string };
  turn?: number;
}
export function luckyPouch(
  k: Kit,
  { at, size, cloth, gold, turn = 0 }: LuckyPouch,
) {
  const tassel = (x: number, name: string) =>
    k.form(
      `M${x - 1.4} 6Q${x - 2.8} 10 ${x - 2.6} 15.4Q${x} 16.6 ${x + 2.6} 15.4Q${x + 2.8} 10 ${x + 1.4} 6Z`,
      k.linear(
        name,
        [x - 3, 0, x + 3, 0],
        [
          [0, gold.base],
          [0.35, gold.lit],
          [1, gold.deep],
        ],
      ),
      "",
      { kind: "seam" },
    );
  return group(
    line("M0 -19V-8", gold.deep, 3) +
      line("M0 -19V-8", gold.base, 1.6) +
      tassel(-10.4, "pouchA") +
      tassel(10.4, "pouchB") +
      line("M-4 -7Q-10.6 -4 -10.4 6M4 -7Q10.6 -4 10.4 6", gold.base, 1.5) +
      k.form(
        "M-4.4 -7Q-11.4 -3 -11 4Q-10 12 0 12.4Q10 12 11 4Q11.4 -3 4.4 -7Q8 -10.6 6 -12.4Q0 -10 -6 -12.4Q-8 -10.6 -4.4 -7Z",
        clothFill(k, "pouch", cloth, [-10, -8, 10, 10]),
        line(
          "M-3 -6.4Q-7 -2 -7 2M0 -6.4V-2M3 -6.4Q7 -2 7 2",
          cloth.deep,
          1,
          0.65,
        ) +
          flat("M-11 7Q0 13 11 7V13H-11Z", cloth.deep, 0.35) +
          plumBlossom([0, 3.6], 4.4, {
            petal: gold.lit,
            lit: "#ffffff",
            heart: gold.deep,
          }) +
          flat(
            goldLeaf({ x: -7.4, y: 3 }, 1.7) + goldLeaf({ x: 7.4, y: 3 }, 1.7),
            gold.base,
          ),
      ) +
      path(
        "M-5 -8.4Q0 -6.4 5 -8.4L5 -5.8Q0 -3.8 -5 -5.8Z",
        gold.base,
        ' stroke-width="1.1"',
      ),
    `translate(${at.join(" ")}) rotate(${turn}) scale(${size})`,
  );
}
