import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { leaf } from "../bloom";
import { stick } from "../hairpin";

export const INK = "#601838";
/** One spike of lavender on a long bare stalk: florets in pairs, a bud on top. */
const PAIRS = [-15, -20.4, -25.6] as const;
const FLORET = "M0 2Q-4.6 1 -4.4 -2.8Q-2 -4.6 0 -3Q2 -4.6 4.4 -2.8Q4.6 1 0 2Z";
const spike = (k: Kit, turn: number, size = 1) => {
  const floret = path(
    FLORET,
    k.linear(
      "floret",
      [-3, -4, 3, 2],
      [
        [0, "#eadaff"],
        [0.5, "#b591f4"],
        [1, "#7d58c8"],
      ],
    ),
    ` stroke="${INK}" stroke-width="1.5"`,
  );
  return group(
    line("M0 3V-26", INK, 4.4) +
      line("M0 3V-26", "#8fbf78", 2.2) +
      PAIRS.map(
        (y, i) =>
          group(floret, `translate(${-3.4 + i * 0.5} ${y}) rotate(-24)`) +
          group(floret, `translate(${3.4 - i * 0.5} ${y}) rotate(24)`),
      ).join("") +
      group(floret, "translate(0 -30.6) scale(.86)"),
    `rotate(${turn}) scale(${size})`,
  );
};
/** Three spikes fanned out of a twist of paper string. */
export const blossom = (k: Kit) =>
  stick(INK) +
  leaf(140, INK, { long: 13, wide: 3.4, base: "#7fae6b" }) +
  spike(k, 100, 0.8) +
  spike(k, 4, 0.8) +
  spike(k, 52, 0.94) +
  path(
    "M-3.6 -3.4Q1.4 -5.4 5 -1.4Q5 3 1 4.4Q-4 3 -3.6 -3.4Z",
    "#fff1d8",
    ` stroke="${INK}" stroke-width="1.6"`,
  ) +
  line("M-1.6 -2.6Q1 0 0.6 3.2", "#c99a6a", 1);
/** On the cloth: one sprig. */
export const PRINT =
  line("M0 5Q0.6 0 0 -4", "#a9cfa0", 1) +
  [
    [-1.4, -1],
    [1.5, -2],
    [-1.3, -3.6],
    [1.2, -4.6],
    [0, -6.2],
  ]
    .map(([x, y]) => dot(x, y, 1.3, 1.2, "#cdb3f7"))
    .join("");
