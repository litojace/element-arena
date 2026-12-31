import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { braid, GOLD } from "../kit/gold";
import { plume } from "../kit/plume";
import { BOLT, FELT, INK } from "./cloth";

/**
 * A tricorne: a round crown, its brim turned up on three sides. One point is
 * over the brow; in front two flaps meet there, from behind the third one
 * runs across from corner to corner.
 */
interface Turn {
  crown: string;
  flap: string;
  /** The flap's own upper edge, bound in braid. */
  bound: string;
  light: string;
}
const TURNS: Record<RedesignView, Turn> = {
  down: {
    crown: "M66 62Q64 38 82 32.6Q100 28.6 118 32.6Q136 38 134 62Z",
    flap: "M45 46Q58 45.6 74 49.6Q90 54 100 60Q110 54 126 49.6Q142 45.6 155 46Q147 60 132 64.6Q114 68 100 75Q86 68 68 64.6Q53 60 45 46Z",
    bound:
      "M45 46Q58 45.6 74 49.6Q90 54 100 60Q110 54 126 49.6Q142 45.6 155 46",
    light: "M76 38Q86 33.6 98 33",
  },
  left: {
    crown: "M66 60Q66 34 84 28.6Q102 24.4 120 30Q136 36 137 62Z",
    flap: "M43 64Q53 60 63 51.6Q80 40.4 103 40.6Q126 41.6 141 47.6Q149 50.6 156 48Q153 64 142 70Q120 75.6 98 73.6Q78 71.6 62 68.6Q50 68.6 43 64Z",
    bound:
      "M43 64Q53 60 63 51.6Q80 40.4 103 40.6Q126 41.6 141 47.6Q149 50.6 156 48",
    light: "M78 34Q90 28.8 104 29.4",
  },
  up: {
    crown: "M66 62Q64 38 82 32.6Q100 28.6 118 32.6Q136 38 134 62Z",
    flap: "M45 46Q56 50 72 48.4Q100 45 128 48.4Q144 50 155 46Q150 66 134 73Q117 78.6 100 78.6Q83 78.6 66 73Q50 66 45 46Z",
    bound: "M45 46Q56 50 72 48.4Q100 45 128 48.4Q144 50 155 46",
    light: "M76 38Q86 33.6 98 33",
  },
};
/** A gold cockade with the storm's bolt in it. */
const cockade = (k: Kit) =>
  path(
    "M0 -9.4L3 -6.6L7 -7L6.8 -3L9.4 0L6.8 3L7 7L3 6.6L0 9.4L-3 6.6L-7 7L-6.8 3L-9.4 0L-6.8 -3L-7 -7L-3 -6.6Z",
    k.linear(
      "cockade",
      [-6, -8, 6, 8],
      [
        [0, GOLD.lit],
        [0.5, GOLD.mid],
        [1, GOLD.deep],
      ],
    ),
    ' stroke-width="1.9"',
  ) +
  `<circle r="5.2" fill="${INK}" stroke="none"/>` +
  lit(flat("M1.6 -4.6L-3.2 .8H-.4L-1.6 4.6L3.2 -.9H.4Z", BOLT), BOLT);
const PLUMAGE = { lit: "#ffffff", mid: "#e6f1ff", deep: "#8ea6d0" };
/** Pinned on its left: over the crown and down behind. */
const PLUMES: Record<
  RedesignView,
  readonly (readonly [number, number, number])[]
> = {
  down: [
    [121, 56, 3],
    [122, 42, 7],
    [130, 29, 9],
    [144, 23, 9],
    [156, 28, 7],
    [161, 38, 1.6],
  ],
  left: [
    [84, 52, 3],
    [90, 38, 7],
    [104, 27, 9.4],
    [123, 23, 9.6],
    [140, 28, 8],
    [150, 38, 1.8],
  ],
  up: [
    [79, 56, 3],
    [78, 42, 7],
    [70, 29, 9],
    [56, 23, 9],
    [44, 28, 7],
    [39, 38, 1.6],
  ],
};
const COCKADE: Record<"down" | "left", string> = {
  down: "translate(120 57) rotate(8) scale(.94)",
  left: "translate(86 56) scale(.96)",
};
export const tricorne = (k: Kit, dir: RedesignView) => {
  const { crown, flap, bound, light } = TURNS[dir];
  const feather = plume(k, "plume", PLUMES[dir], PLUMAGE);
  return `<g data-hat="worn">${
    k.form(
      crown,
      clothFill(k, "crown", FELT, [68, 34, 132, 60]),
      line(light, FELT.light, 2.4, 0.7) +
        flat("M50 48H150V80H50Z", FELT.deep, 0.5),
    ) +
    // It rises from behind the flap that holds it, from every side but that one.
    (dir === "left" ? "" : feather) +
    k.form(
      flap,
      clothFill(k, "flap", FELT, [50, 48, 150, 72]),
      group(line(bound, FELT.deep, 9, 0.5), "translate(0 5)") +
        line(
          dir === "down"
            ? "M100 61V74"
            : dir === "left"
              ? "M45 64.4Q54 64 63 60"
              : "",
          FELT.deep,
          1.6,
          0.8,
        ) +
        braid(bound, 3.4),
    ) +
    (dir === "left" ? feather : "") +
    (dir === "up" ? "" : group(cockade(k), COCKADE[dir]))
  }</g>`;
};
