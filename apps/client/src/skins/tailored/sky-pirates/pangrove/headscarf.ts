import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import type { Kit } from "../../types";
import { roundCap, type RoundCap } from "../kit/round-cap";
import { INK, SCARF, VINE } from "./cloth";
import { hibiscus, leaf } from "./plants";

/** Folds pulled toward the knot: from it, or up from the band to the brow. */
const FOLDS: Record<RedesignView, string> = {
  down: "M62 58Q72 50 88 49M138 58Q128 50 112 49M66 50Q80 41 100 42Q118 42 130 48",
  left: "M142 68Q118 56 92 57M142 66Q120 46 98 44M141 63Q130 46 118 40",
  up: "M100 70Q84 58 66 58M100 70Q116 58 134 58M99 68Q92 50 78 44M101 68Q108 50 122 44",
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
  leaf(17, 62) + leaf(16, 118) + leaf(14, 6) + group(hibiscus, "scale(.96)");
/** The knot behind; the flower over its left ear, the viewer's right in front. */
const KNOT: Partial<Record<RedesignView, string>> = {
  left: "translate(142 71) rotate(-18)",
  up: "translate(100 72)",
};
const BLOOM: Record<RedesignView, string> = {
  down: "translate(134 58)",
  left: "translate(96 56)",
  up: "translate(66 60) scale(-.86 .86)",
};
export const headscarf = (k: Kit, dir: RedesignView) => {
  const tied = KNOT[dir];
  return (
    roundCap(k, dir, SCARF_CAP) +
    (tied ? group(knot(k), tied) : "") +
    group(bloom, BLOOM[dir])
  );
};
