import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { star } from "../props/star";
import { NAVY, INK, RED } from "./cloth";

/**
 * A football helmet, its face open and without a guard: one glossy shell over
 * the skull and down past the cheeks to the nape, a stripe over the crown and
 * a star on each side. The ears come out through it.
 */
const SHELL: Record<RedesignView, string> = {
  down: "M54.6 92C51 60 68 38.6 100 38.6C132 38.6 149 60 145.4 92Q139 95.6 134.6 91Q134.6 76 127 68.4Q100 61 73 68.4Q65.4 76 65.4 91Q61 95.6 54.6 92Z",
  left: "M62.4 68.6C62 48 80 38.6 103 38.6C133 38.6 149 62 145.4 92Q144.4 98 138 99.6Q124 103 113 100.4Q106.6 98 106.4 88Q105 74.6 90 70.6Q76 67.6 62.4 68.6Z",
  up: "M54.6 90C51 60 68 38.6 100 38.6C132 38.6 149 60 145.4 90Q144 96 138 98Q100 106 62 98Q56 96 54.6 90Z",
};
/** The rim round its opening, padded in navy. */
const RIM: Record<RedesignView, string> = {
  down: "M134.6 91Q134.6 76 127 68.4Q100 61 73 68.4Q65.4 76 65.4 91",
  left: "M62.4 68.6Q76 67.6 90 70.6Q105 74.6 106.4 88Q106.6 98 113 100.4Q124 103 138 99.6",
  up: "M138 98Q100 106 62 98",
};
/** Down the middle of it, along the top in profile. */
const STRIPE: Record<RedesignView, { d: string; wide: number }> = {
  down: { d: "M100 36V68", wide: 1 },
  left: {
    d: "M63 66C64 50 82 41.6 103 41.6C130 41.6 145 62 142.6 92",
    wide: 0.6,
  },
  up: { d: "M100 36V104", wide: 1 },
};
/** The star on its side: whole in profile, narrow from in front. */
const BADGES: Record<
  RedesignView,
  readonly (readonly [number, number, number])[]
> = {
  down: [
    [60.6, 80, 0.42],
    [139.4, 80, 0.42],
  ],
  left: [[125, 85, 1]],
  up: [
    [66, 80, 0.7],
    [134, 80, 0.7],
  ],
};
const badge = ([x, y, seen]: readonly [number, number, number]) =>
  group(
    dot(0, 0, 9.4, 9.4, INK) +
      dot(0, 0, 7.8, 7.8, NAVY.base) +
      flat(star(6), "#ffffff"),
    `translate(${x} ${y}) scale(${seen} 1)`,
  );
/** Its near ear in profile, out through the side of the shell. */
const nearEar = (k: Kit, x: number, y: number) =>
  k.form(
    `M${x - 11} ${y + 3}Q${x - 13} ${y - 13} ${x} ${y - 13.6}Q${x + 13} ${y - 13} ${x + 11} ${y + 3}Q${x} ${y + 10} ${x - 11} ${y + 3}Z`,
    k.linear(
      "ear",
      [x - 9, y - 12, x + 9, y + 8],
      [
        [0, "#d98a84"],
        [1, "#b23a38"],
      ],
    ),
    dot(x - 0.6, y - 1.6, 6.4, 6.6, "#7c2426", 0.85),
  );
export const helmet = (k: Kit, dir: RedesignView) => {
  const { d, wide } = STRIPE[dir];
  return `<g data-hat="worn">${
    k.form(
      SHELL[dir],
      k.radial(
        "shell",
        [84, 52, 76],
        [
          [0, "#ffffff"],
          [0.45, "#e4e8f1"],
          [0.8, "#aab2c8"],
          [1, "#7a83a0"],
        ],
      ),
      line(d, INK, 13.6 * wide) +
        line(d, "#ffffff", 11 * wide) +
        line(d, RED.base, 6 * wide) +
        line(RIM[dir], INK, 7.4) +
        line(RIM[dir], NAVY.base, 5.2) +
        BADGES[dir].map(badge).join("") +
        line(
          dir === "left" ? "M76 57Q82 50.4 92 47.6" : "M66 62Q70 52.6 80 47.4",
          "#ffffff",
          3.2,
          0.95,
        ),
    ) + (dir === "left" ? nearEar(k, 119, 61) : "")
  }</g>`;
};
