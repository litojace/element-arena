import { dot, group, line } from "../../../../champion-redesign/kit";
import { leaf } from "../bloom";
import { stick } from "../hairpin";

export const INK = "#421025";
/** The indigo plant flowers in beads: rose pink, strung up a red stalk. */
const BEADS = [
  [0, -24, 2.4],
  [-2.2, -20.4, 2.9],
  [2.2, -18.6, 2.9],
  [-2.6, -15.4, 3.2],
  [2.8, -13, 3.2],
  [-2.6, -9.6, 3.2],
  [2.6, -7.4, 3],
] as const;
const spike = (turn: number, size: number) =>
  group(
    line("M0 0V-22", INK, 3.6) +
      line("M0 0V-22", "#b8385e", 1.8) +
      BEADS.map(([x, y, r]) => dot(x, y, r + 1.3, r + 1.3, INK)).join("") +
      BEADS.map(
        ([x, y, r], i) =>
          dot(x, y, r, r, i % 2 ? "#ff9dbb" : "#f2688f") +
          dot(x - 0.8, y - 0.9, r * 0.36, r * 0.36, "#ffe3ec"),
      ).join(""),
    `rotate(${turn}) scale(${size})`,
  );
export const blossom = () =>
  stick(INK) +
  spike(8, 0.92) +
  spike(94, 0.84) +
  spike(50, 1.08) +
  leaf(142, INK, { long: 23, wide: 6.6, base: "#3f7f78", rib: "#a9dccb" }) +
  leaf(-34, INK, { long: 20, wide: 6, base: "#3f7f78", rib: "#a9dccb" }) +
  leaf(-122, INK, { long: 19, wide: 6, base: "#57998a", rib: "#c6ecdc" });
/** On the cloth: the uneven rings that tying it leaves undyed. */
export const PRINT = line(
  "M-0.6 -4.2Q3.6 -4.6 4.2 -0.6Q4.4 3.6 0.4 4Q-4 4.2 -4.2 0.2Q-4.2 -3.6 -0.6 -4.2Z",
  "#c9d6fa",
  1.6,
);
