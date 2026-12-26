import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { INK, PETAL, VINE } from "./cloth";

/** One leaf from (0, 0) up, its lit half on the viewer's left. */
export const leaf = (long: number, turn = 0) => {
  const w = long * 0.42;
  return group(
    path(
      `M0 0Q${(-w * 1.5).toFixed(1)} ${(-long * 0.45).toFixed(1)} 0 ${-long}Q${(w * 1.5).toFixed(1)} ${(-long * 0.45).toFixed(1)} 0 0Z`,
      VINE.mid,
      ` stroke="${INK}" stroke-width="1.6"`,
    ) +
      flat(
        `M0 0Q${(-w * 1.2).toFixed(1)} ${(-long * 0.45).toFixed(1)} 0 ${(-long * 0.9).toFixed(1)}Z`,
        VINE.lit,
        0.75,
      ) +
      line(`M0 -1V${(-long * 0.74).toFixed(1)}`, VINE.deep, 1),
    `rotate(${turn})`,
  );
};
/** A hibiscus, five broad petals and its long pistil. */
export const hibiscus =
  [0, 72, 144, 216, 288]
    .map((a) =>
      group(
        path(
          "M0 0Q-9.4 -4 -7 -11.4Q-3.6 -15.4 0 -12.8Q3.6 -15.4 7 -11.4Q9.4 -4 0 0Z",
          PETAL.mid,
          ` stroke="${PETAL.deep}" stroke-width="1.5"`,
        ) + line("M0 -3V-9.6M-1.6 -3Q-4 -7 -4 -9", PETAL.lit, 1.2, 0.9),
        `rotate(${a})`,
      ),
    )
    .join("") +
  dot(0, 0, 3.2, 3.2, PETAL.deep) +
  line("M0 0L5.4 -7.4", "#b01a4c", 3.6) +
  line("M0 0L5.4 -7.4", "#ffe27a", 2) +
  [
    [5.6, -8],
    [7, -6.4],
    [3.8, -8.4],
  ]
    .map(([x, y]) => dot(x, y, 1.3, 1.3, "#ffe27a"))
    .join("");
