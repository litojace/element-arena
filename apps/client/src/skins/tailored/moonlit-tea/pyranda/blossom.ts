import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { bloom, leaf } from "../bloom";

export const INK = "#4a1223";
/** The cinnamon tree's small cream blossom, tied to two quills of its bark. */
const PETAL = "M0 1Q-5 -3 -4 -9Q-2 -12.4 0 -12.6Q2 -12.4 4 -9Q5 -3 0 1Z";
const quill = (k: Kit, turn: number) =>
  group(
    k.form(
      "M-3.6 -17Q0 -19 3.6 -17V15Q0 17 -3.6 15Z",
      k.linear(
        "bark",
        [-4, 0, 4, 0],
        [
          [0, "#d79a5e"],
          [0.4, "#b06a38"],
          [1, "#74391f"],
        ],
      ),
      line("M0.6 -17V15", "#5c2a18", 1.1, 0.8),
    ) +
      path(
        "M-3.6 -17Q0 -19 3.6 -17Q0 -14.8 -3.6 -17Z",
        "#5c2a18",
        ` stroke="${INK}" stroke-width="1.3"`,
      ),
    `rotate(${turn})`,
  );
export const blossom = (k: Kit) =>
  quill(k, -36) +
  quill(k, 34) +
  leaf(92, INK, { long: 18, wide: 5 }) +
  leaf(-88, INK, { long: 16, wide: 5 }) +
  bloom(k, "cinnamon", {
    petal: PETAL,
    count: 6,
    reach: 12.6,
    colors: ["#e7b84e", "#fff6dc", "#fffdf4"],
    ink: INK,
  }) +
  dot(0, 0, 3, 3, "#c9782c") +
  dot(-0.8, -0.8, 1, 1, "#ffe3a0");
/** A curled quill lying on its side, the roll of it showing at one end. */
const curled =
  line("M-2.6 0H4.4", "#8f5230", 4.4) +
  line("M-2.6 0H4.4", "#d59a6a", 3.2) +
  line("M-1.4 -0.7H4.2", "#efc79c", 0.8) +
  dot(-3, 0, 2.5, 2.5, "#8f5230") +
  dot(-3, 0, 1.8, 1.8, "#efc79c") +
  line("M-3.9 0.2Q-3.2 -1.3 -2.2 -0.3Q-2 0.9 -3 0.8", "#8f5230", 0.7);
/** Star anise: six pods, a seed in each of the open ones. */
const anise = Array.from({ length: 6 }, (_, i) =>
  group(
    dot(0, -2.1, 0.95, 1.8, "#c98a5c") + dot(0, -2.3, 0.45, 0.6, "#6b351d"),
    `rotate(${i * 60})`,
  ),
).join("");
/** On the cloth: a quill of the bark with a star anise beside it. */
export const PRINT =
  group(curled, "translate(-1.6 1.6) rotate(-14)") +
  group(anise, "translate(4 -3.4)");
