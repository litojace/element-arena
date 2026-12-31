import { flat, group, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";

/**
 * A head of kimchi cabbage (baechu) with the red seasoning between its leaves,
 * its root down. It is 34 wide and 40 high round (0, 0).
 */
export interface Cabbage {
  at: Pt;
  size: number;
  turn?: number;
  ink: string;
}
const RED = { lit: "#ff8a5c", base: "#e03a26", deep: "#8e1616" };
/** From the outermost leaf to the heart: how it leans, how wide and how tall. */
const LEAVES = [
  { lean: -44, wide: 9.6, tall: 25, tip: "#5fa544" },
  { lean: 44, wide: 9.6, tall: 25, tip: "#4c9340" },
  { lean: -23, wide: 9.4, tall: 31, tip: "#8cc552" },
  { lean: 24, wide: 9.4, tall: 30, tip: "#7dbb4a" },
  { lean: 1, wide: 9, tall: 31, tip: "#c9e36c" },
] as const;
const n = (v: number) => v.toFixed(1);
/** One leaf from the root at (0, 0) up, its top edge ruffled. */
const outline = (wide: number, tall: number) =>
  `M${-wide * 0.55} 0Q${n(-wide * 1.06)} ${n(-tall * 0.42)} ${n(-wide)} ${n(-tall * 0.72)}Q${n(-wide * 1.24)} ${n(-tall * 0.86)} ${n(-wide * 0.74)} ${n(-tall * 0.9)}Q${n(-wide * 0.62)} ${n(-tall * 1.06)} ${n(-wide * 0.24)} ${n(-tall * 0.97)}Q0 ${n(-tall * 1.1)} ${n(wide * 0.26)} ${n(-tall * 0.97)}Q${n(wide * 0.64)} ${n(-tall * 1.06)} ${n(wide * 0.76)} ${n(-tall * 0.9)}Q${n(wide * 1.24)} ${n(-tall * 0.86)} ${n(wide)} ${n(-tall * 0.72)}Q${n(wide * 1.06)} ${n(-tall * 0.42)} ${n(wide * 0.55)} 0Z`;
export const cabbage = (
  k: Kit,
  { at: [x, y], size, turn = 0, ink }: Cabbage,
) => {
  const leaf = (
    { lean, wide, tall, tip }: (typeof LEAVES)[number],
    i: number,
  ) => {
    const shape = outline(wide, tall);
    return group(
      // The seasoning stands past the leaf in front of it.
      (i > 1
        ? group(flat(shape, ink), "scale(1.27 1.115)") +
          group(flat(shape, RED.base), "scale(1.15 1.065)")
        : "") +
        k.form(
          shape,
          k.linear(
            `leaf${i}`,
            [0, 0, 0, -tall],
            [
              [0, "#ffffff"],
              [0.46, "#f4fbdc"],
              [0.7, tip],
              [1, tip],
            ],
          ),
          line(
            `M0 0V${n(-tall * 0.6)}M0 ${n(-tall * 0.42)}L${n(-wide * 0.6)} ${n(-tall * 0.76)}M0 ${n(-tall * 0.42)}L${n(wide * 0.6)} ${n(-tall * 0.76)}M0 ${n(-tall * 0.56)}V${n(-tall * 0.86)}`,
            "#ffffff",
            1.5,
            0.8,
          ) +
            flat(
              `M${n(wide * 0.3)} 0Q${n(wide * 0.8)} ${n(-tall * 0.5)} ${n(wide * 0.6)} ${n(-tall)}H${n(wide * 1.4)}V0Z`,
              "#2f5a2a",
              0.16,
            ) +
            (i === LEAVES.length - 1
              ? // A little of it rubbed on the heart as well.
                line(
                  `M${n(-wide * 0.5)} ${n(-tall * 0.34)}q2 2 4 .6M${n(wide * 0.1)} ${n(-tall * 0.2)}q2 1.4 3.4 0`,
                  RED.base,
                  2,
                  0.9,
                ) +
                line(
                  `M${n(-wide * 0.42)} ${n(-tall * 0.36)}q1 1 2 .5`,
                  RED.lit,
                  0.8,
                )
              : ""),
          { kind: "seam" },
        ),
      `translate(0 17) rotate(${lean})`,
    );
  };
  return group(
    LEAVES.map(leaf).join("") +
      k.form(
        "M-8 13Q0 10.6 8 13Q9.4 18 5 20Q0 21.4 -5 20Q-9.4 18 -8 13Z",
        "#f3f1da",
        line("M-5 17.6Q0 19 5 17.6", "#b9b48a", 1.1),
        { kind: "seam" },
      ),
    `translate(${x} ${y}) rotate(${turn}) scale(${size})`,
  );
};
