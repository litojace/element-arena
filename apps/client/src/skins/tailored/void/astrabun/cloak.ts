import { group, line } from "../../../../champion-redesign/kit";
import { opening, plate } from "../../armor/steel";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, TailorView } from "../../types";
import { CLOAK, INK, LINING, STEEL } from "./steel";

/**
 * A short cloak off one shoulder, so the sword arm is free: black silk lined
 * with violet, pinned under the chin. Its hem is cut to points, longer from
 * Stage II on.
 */
const HANG = {
  /** From behind, off the viewer's right shoulder and down across the back. */
  up: {
    1: "M82 113Q104 122 128 114Q142 122 148 140L152 160L141 156L137 167L126 159L118 169L109 159L98 164Q96 140 82 113Z",
    2: "M82 113Q104 122 128 114Q146 122 154 142L164 170L150 164L146 177L132 167L122 179L111 167L96 173Q96 140 82 113Z",
  },
  left: {
    1: "M101 113Q120 112 128 120Q140 136 148 157L138 154L136 165L126 158L118 167L109 159Q102 138 101 113Z",
    2: "M101 113Q120 112 129 120Q148 138 166 164L151 160L149 173L136 165L126 177L115 167L106 171Q101 140 101 113Z",
  },
  /** From the front, what shows past the body on that side: its lining. */
  down: {
    1: "M82 114Q58 120 50 140L46 160L56 156L60 166L72 160L84 166Z",
    2: "M82 114Q54 120 44 142L34 169L49 163L54 176L68 166L84 174Z",
  },
} as const;
const FOLDS = {
  up: [
    [112, 122, 128, 144, 134, 168],
    [104, 126, 114, 146, 116, 168],
    [124, 120, 142, 140, 150, 162],
  ],
  left: [
    [114, 122, 124, 144, 127, 168],
    [122, 120, 138, 142, 148, 166],
  ],
  down: [
    [74, 124, 60, 144, 54, 166],
    [80, 130, 72, 150, 70, 168],
  ],
} as const;
export const cloak = (k: Kit, { dir, stage }: TailorView) => {
  const cloth = dir === "down" ? LINING : CLOAK,
    d = HANG[dir][stage < 2 ? 1 : 2];
  return k.form(
    d,
    clothFill(
      k,
      "cloak",
      cloth,
      dir === "down" ? [44, 130, 84, 150] : [92, 122, 152, 162],
    ),
    FOLDS[dir]
      .map(([a, b, c, e, f, g], i) =>
        fold(
          k,
          `cl${i}`,
          [
            [a, b],
            [c, e],
            [f, g],
          ],
          9,
          cloth,
        ),
      )
      .join("") + line(d, dir === "down" ? CLOAK.base : LINING.base, 4.6),
  );
};
/** Over the shoulder it hangs from, and the pin that holds it. */
const DRAPE = {
  down: "M108 118Q88 128 70 133Q55 138 49.6 148Q46 134 53 122Q62 111 78 110Q92 117 108 118Z",
  up: "M88 113Q104 121 122 110Q138 111 147 122Q154 134 150.4 148Q145 138 130 133Q108 128 88 113Z",
  left: "M88 119Q102 122 114 113Q124 114 130 124Q132 134 130 141Q122 130 108 128Q96 127 88 119Z",
};
export const drape = (k: Kit, { dir }: TailorView) =>
  k.form(
    DRAPE[dir],
    clothFill(
      k,
      "drape",
      CLOAK,
      dir === "down"
        ? [52, 114, 100, 140]
        : dir === "up"
          ? [92, 112, 148, 142]
          : [90, 114, 130, 134],
    ),
    line(DRAPE[dir], LINING.base, 3.6),
  ) +
  (dir === "up"
    ? ""
    : group(
        line("M-9 -2L9 2", INK, 6) +
          line("M-9 -2L9 2", STEEL.edge, 2.6) +
          plate(k, "pin", "M0 -7.6L7.6 0L0 7.6L-7.6 0Z", STEEL, {
            span: [-6, -5, 6, 6],
            rim: 1.1,
          }) +
          opening(k, "pinned", STEEL, "M0 -3.6L3.6 0L0 3.6L-3.6 0Z", [0, 0, 5]),
        dir === "left" ? "translate(88 123) scale(.86)" : "translate(108 122)",
      ));
