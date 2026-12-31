import { group, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { tanghulu } from "./tanghulu";

/**
 * The seller's stand: a bundle of straw bound round the top of a pole, the
 * skewers stuck in it all round. Its pole stands at `foot` and
 * is `pole` long up to the straw.
 */
const STRAW = { lit: "#ffe9a8", base: "#dcb254", deep: "#8d621e" };
/** Each skewer: where it goes in, and where it points. */
const SKEWERS: readonly (readonly [from: Pt, to: Pt])[] = [
  [
    [-4, -78],
    [-14, -96],
  ],
  [
    [4, -78],
    [14, -96],
  ],
  [
    [-6, -64],
    [-24, -76],
  ],
  [
    [6, -64],
    [24, -76],
  ],
  [
    [-6, -50],
    [-24, -58],
  ],
  [
    [6, -50],
    [24, -58],
  ],
];
export const strawStand = (
  k: Kit,
  {
    foot: [x, y],
    lean,
    pole,
    ink,
  }: { foot: Pt; lean: number; pole: number; ink: string },
) => {
  const wood = `M0 0V${-pole - 4}`;
  return group(
    line(wood, ink, 6) +
      line(wood, "#9a6634", 3.6) +
      line(`M-0.8 -2V${-pole}`, "#dba868", 1) +
      group(
        SKEWERS.map(([foot, tip], i) =>
          tanghulu(k, `sk${i}`, { foot, tip, berries: 3, r: 4, ink }),
        ).join("") +
          k.form(
            "M-7.4 -40Q-10.6 -60 -8 -80Q0 -86 8 -80Q10.6 -60 7.4 -40Q0 -36.6 -7.4 -40Z",
            k.linear(
              "straw",
              [-9, -60, 9, -58],
              [
                [0, STRAW.lit],
                [0.5, STRAW.base],
                [1, STRAW.deep],
              ],
            ),
            line(
              "M-5 -80Q-6 -60 -4.6 -40M-1.4 -82Q-2 -60 -1.4 -39M2.4 -82Q3 -60 2.4 -39M5.6 -80Q6.6 -60 5 -40",
              STRAW.deep,
              1.1,
              0.8,
            ) +
              line(
                "M-10 -72Q0 -68.6 10 -72M-10 -52Q0 -48.6 10 -52",
                "#c9382c",
                2.6,
              ),
          ),
        `translate(0 ${40 - pole})`,
      ),
    `translate(${x} ${y}) rotate(${lean})`,
  );
};
