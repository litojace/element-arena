import { flat, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { INK, WARE } from "./ware";

/** Its yuzu, which is the sun: round, with a dimple and a leaf, on (0, 0). */
const ROUND = (r: number) =>
  `M${-r} 0A${r} ${r * 0.96} 0 1 1 ${r} 0A${r} ${r * 0.96} 0 1 1 ${-r} 0Z`;
export const yuzu = (k: Kit, name: string, r: number, leaf = true) =>
  k.form(
    ROUND(r),
    k.radial(
      name,
      [-r * 0.35, -r * 0.4, r * 1.7],
      [
        [0, "#fffce0"],
        [0.4, "#ffe25e"],
        [1, "#f59a22"],
      ],
    ),
    line(
      `M${-r * 0.64} ${-r * 0.1}Q${-r * 0.56} ${-r * 0.62} ${-r * 0.06} ${-r * 0.7}`,
      "#ffffff",
      r * 0.2,
      0.9,
    ) + flat(ROUND(r * 0.12), "#b8620e", 0.6),
  ) +
  (leaf
    ? k.form(
        `M1 ${-r * 0.88}Q${r * 0.7} ${-r * 1.4} ${r * 1.6} ${-r}Q${r * 1.1} ${-r * 0.5} 1 ${-r * 0.88}Z`,
        "#8fcf6e",
        line(
          `M4 ${-r * 0.92}Q${r * 0.8} ${-r * 1.08} ${r * 1.24} ${-r * 0.94}`,
          "#4b8f48",
          1.3,
        ),
      )
    : "");
/** A wisp of steam, an S of white. */
export const steam = (d: string, width = 3.4) =>
  line(d, INK, width + 3) + line(d, WARE.light, width);
