import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { bodice } from "../../bodice";
import { collarBand } from "../../collar-band";
import { CUT, FOLDS, ROUND } from "../../costumes/auralynx/jacket";
import { clothFill } from "../../fabric";
import { fading, fold, headShade, seam, stitches } from "../../folds";
import { pairOfSleeves } from "../../pair-of-sleeves";
import type { Kit } from "../../types";
import { BLACK, INK, SHADE, WHITE } from "./cloth";

/**
 * The upper half of a taekwondo suit: a pullover with a V neck, nothing
 * crossing in front, the neck bound in a broad black band; slit at both hips.
 */
const NECK: Record<
  "down" | "left",
  { open: string; bands: readonly (readonly Pt[])[] }
> = {
  down: {
    open: "M85 106H115L100 133Z",
    bands: [
      [
        [84.4, 111],
        [91, 122],
        [100, 135],
      ],
      [
        [115.6, 111],
        [109, 122],
        [100, 135],
      ],
    ],
  },
  left: {
    open: "M78 106H102L84 133L77 122Z",
    bands: [
      [
        [79, 111],
        [80, 122],
        [83.6, 134],
      ],
      [
        [102, 111],
        [94.6, 122],
        [83.6, 134],
      ],
    ],
  },
};
const neck = (k: Kit, dir: "down" | "left") => {
  const { open, bands } = NECK[dir];
  return (
    flat(open, "#f3e0d6") +
    flat(open, INK, 0.14) +
    bands
      .map((run, i) =>
        collarBand(k, `neck${i}`, run, { cloth: BLACK, on: WHITE, wide: 6.6 }),
      )
      .join("")
  );
};
const FOOT = 164;
export const dobok = (k: Kit, dir: RedesignView) => {
  const side = dir === "left",
    on = ROUND[side ? "side" : "front"],
    cut = CUT[side ? "side" : "front"],
    fill = clothFill(k, "dobok", WHITE, [72, 122, 131, 146]);
  const folds =
    FOLDS[dir]
      .map(([points, width, depth], i) =>
        fold(k, `f${i}`, points, width, WHITE, { depth }),
      )
      .join("") +
    fading(k, "far", on.down(0.99, 114, 167), 12, WHITE.deep, 0.6, true);
  const slits = (side ? [0.22] : [-0.8, 0.8])
    .map((u) => {
      const run = on.down(u, 154, 168);
      return (
        line(smooth(run, false), WHITE.deep, 2.4) +
        line(smooth(run, false), INK, 0.9, 0.6)
      );
    })
    .join("");
  const sewnOn =
    line(on.level(FOOT - 3.4), WHITE.deep, 0.9, 0.7) +
    stitches(on.level(FOOT - 1.8), WHITE.deep, 0.7, 1.8) +
    slits +
    (dir === "up"
      ? seam(on.along(125, -0.96, 0.96), WHITE, 1.2)
      : neck(k, dir));
  return side
    ? k.form(cut, fill, folds + sewnOn + headShade(k, WHITE, SHADE))
    : bodice(k, cut, fill, folds, {
        fabric: WHITE,
        ink: INK,
        sewnOn,
        shade: SHADE,
      });
};
const { front, side, far } = ARM_POSES.auralynx;
/** Wide and straight, a black stripe round each cuff. */
export const sleeves = pairOfSleeves(
  {
    fabric: WHITE,
    ink: INK,
    ease: [2.6, 3.4, 4.8],
    cuff: { fabric: WHITE, share: 0.14, line: BLACK.base },
  },
  { front, near: side, far },
);
