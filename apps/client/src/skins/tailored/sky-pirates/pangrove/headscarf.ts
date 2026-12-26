import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { roundCap, type RoundCap } from "../kit/round-cap";
import { INK, SCARF, VINE } from "./cloth";
import { hibiscus, leaf } from "./plants";

/** Folds pulled toward the knot at its left side. */
const FOLDS: Record<RedesignView, string> = {
  down: "M140 60Q112 46 64 55M140 58Q116 40 78 44M138 56Q126 42 106 40",
  left: "M134 66Q104 54 68 58M134 64Q112 46 82 44M133 62Q124 48 108 40M135 64Q140 58 138 50",
  up: "M64 66Q92 54 138 62M64 64Q90 46 124 46M66 62Q78 48 98 40",
};
/** Small leaves printed all over it. */
const PRINT: Record<
  RedesignView,
  readonly (readonly [number, number, number])[]
> = {
  down: [
    [76, 52, -40],
    [92, 45, 20],
    [106, 54, -20],
    [120, 46, 50],
  ],
  left: [
    [76, 53, -40],
    [92, 47, 20],
    [112, 50, -30],
    [128, 56, 40],
  ],
  up: [
    [76, 53, 40],
    [91, 45, -20],
    [110, 46, 30],
    [124, 54, -40],
  ],
};
const printed = (dir: RedesignView) =>
  PRINT[dir]
    .map(([x, y, turn]) =>
      group(
        flat("M0 5Q-4.6 0 0 -5.4Q4.6 0 0 5Z", VINE.lit) +
          line("M0 3.4V-2.6", SCARF.deep, 1),
        `translate(${x} ${y}) rotate(${turn})`,
      ),
    )
    .join("");
/** Tied close over the head, its edge rolled up. */
const SCARF_CAP: RoundCap = {
  head: "pangrove",
  cloth: SCARF,
  brow: 64,
  nape: 74,
  top: 41,
  worn: ({ level }, dir) =>
    printed(dir) +
    line(FOLDS[dir], SCARF.deep, 1.8, 0.75) +
    group(line(FOLDS[dir], SCARF.light, 1.3, 0.55), "translate(0 -2)") +
    line(level(4), INK, 9.4) +
    line(level(4), SCARF.base, 6.8) +
    line(level(6), SCARF.light, 1.4, 0.9) +
    line(level(2), SCARF.deep, 1.2, 0.7),
};
/** The knot, and its two ends. */
const knot = (k: Kit) =>
  k.form(
    "M-2 0Q-10 9 -10 25L-4.4 22L-.6 26.4Q3 13 3 1Z",
    clothFill(k, "k1", SCARF, [-10, 2, 3, 24]),
    line("M-3 4Q-6 12 -6 19", SCARF.light, 1.3, 0.7),
  ) +
  k.form(
    "M0 0Q9 7 13 20L7.4 19L4.4 23Q-1 11 -3 2Z",
    clothFill(k, "k2", SCARF, [-2, 2, 12, 20]),
    line("M3 5Q7 11 8.4 16", SCARF.light, 1.3, 0.7),
  ) +
  path(
    "M-6 -5Q0 -8.4 6 -5Q8.6 0 6 4.6Q0 7.6 -6 4.6Q-8.6 0 -6 -5Z",
    SCARF.base,
    "",
  ) +
  line("M-2.4 -3.6Q-3.8 0 -2.2 3M2.6 -3.8Q3.8 0 2.4 3.2", SCARF.deep, 1.3);
const bloom =
  leaf(21, 62) + leaf(20, 118) + leaf(18, 6) + group(hibiscus, "scale(1.08)");
/** Tied at its left side, behind the ear, the flower tucked in above it. */
const KNOT: Record<RedesignView, string> = {
  down: "translate(142 62) rotate(-42)",
  left: "translate(136 67) rotate(-6)",
  up: "translate(63 68) rotate(24) scale(-1 1)",
};
const BLOOM: Record<RedesignView, string> = {
  down: "translate(131 53)",
  left: "translate(110 52)",
  up: "translate(72 53) scale(-.9 .9)",
};
export const headscarf = (k: Kit, dir: RedesignView) =>
  roundCap(k, dir, SCARF_CAP) +
  group(knot(k), KNOT[dir]) +
  group(bloom, BLOOM[dir]);
