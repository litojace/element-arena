import { dot, group, line } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { bloom, leaf, printedBloom } from "../bloom";
import { stick } from "../hairpin";

export const INK = "#5e162c";
/** Hibiscus: five broad petals that ruffle at the rim, one long stamen. */
const PETAL =
  "M0 1Q-8 -3 -10.6 -10Q-11 -14.4 -7.4 -15.4Q-5.4 -18 -2.4 -16.6Q0 -18.6 2.8 -16.6Q6 -17.8 7.6 -15.2Q11 -14 10.4 -10Q8 -3 0 1Z";
export const blossom = (k: Kit) =>
  stick(INK) +
  leaf(108, INK, { long: 20, wide: 6.4 }) +
  leaf(-86, INK, { long: 18, wide: 6 }) +
  bloom(k, "hibiscus", {
    petal: PETAL,
    count: 5,
    reach: 18,
    colors: ["#8f1238", "#f0526a", "#ffb0a4"],
    ink: INK,
    vein: "#a81c46",
  }) +
  dot(0, 0, 3, 3, "#7a0f31") +
  line("M0 0Q5 -1 9.4 -6.4", INK, 4.6) +
  line("M0 0Q5 -1 9.4 -6.4", "#ffe7a0", 2.4) +
  [
    [6.4, -6],
    [9.6, -9],
    [11.8, -6],
    [9.4, -3.6],
  ]
    .map(([x, y]) => dot(x, y, 1.5, 1.5, "#ffc93c"))
    .join("");
/** On the cloth: an open flower of five separate petals, its stamen left pale. */
const SLIM = "M0 -2Q-6 -6 -5.4 -12Q-3 -15.4 0 -13.4Q3 -15.4 5.4 -12Q6 -6 0 -2Z";
export const PRINT =
  group(printedBloom(SLIM, 5, "#ffc2ba"), "scale(.32)") +
  line("M0 0L3 -2.4", "#ffe7a0", 1);
