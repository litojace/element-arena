import { line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, GOWN } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { seam } from "../../folds";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { openFront } from "../props/open-front";
import { shirtCollar, tie } from "../props/shirt-collar";
import { COAT, GREEN, INK, SLACKS, TIE } from "./cloth";
import { heldFlask } from "./flask";
import { goggles, strap } from "./goggles";

const LONG = 0.7;
const { front, left, side, far } = ARM_POSES.cindrake;
const sleeves = pairOfSleeves(
  {
    fabric: COAT,
    ink: INK,
    ease: [3, 3.6, 4],
    // Turned back once, the shirt's green showing.
    cuff: { fabric: COAT, share: 0.18, line: GREEN.base },
  },
  {
    front: endingAt(front, LONG),
    left: endingAt(left, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** The chest pocket with two pens in it. */
const pocket =
  line("M-2.4 -3V-7.6", INK, 4) +
  line("M-2.4 -3V-7.6", "#ff6a55", 2.2) +
  line("M2 -3V-6.6", INK, 4) +
  line("M2 -3V-6.6", "#4aa3ff", 2.2) +
  path(
    "M-6 -3.6H6V5.4Q0 8 -6 5.4Z",
    COAT.base,
    ` stroke="${COAT.deep}" stroke-width="1.5"`,
  ) +
  line("M-5 -1.4H5", COAT.deep, 1.1);
/** A low pocket, its mouth stitched. */
const patch =
  path(
    "M-6.4 -4.6H6.4V5Q0 7 -6.4 5Z",
    "none",
    ` stroke="${COAT.deep}" stroke-width="1.5"`,
  ) + line("M-6 -2.2H6", COAT.deep, 1.1);
const behind = (on: Drape) =>
  seam(on.down(0, 124, 172), COAT, 1.4) +
  line(on.level(147, -0.5, 0.5), COAT.deep, 8) +
  line(on.level(147, -0.5, 0.5), COAT.base, 5.6) +
  line(on.level(145.4, -0.46, 0.46), COAT.light, 1) +
  [-0.42, 0.42]
    .map((u) => {
      const { x, y } = on.spot(u, 147);
      return `<circle cx="${x}" cy="${y}" r="1.7" fill="${COAT.deep}"/>`;
    })
    .join("");
const coat = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: COAT,
    ink: INK,
    shade: [110, 126],
    sewnOn: (kit, on) =>
      line(on.level(162), COAT.deep, 1.1, 0.8) +
      (dir === "up"
        ? behind(on)
        : openFront(kit, on, dir, {
            cloth: COAT,
            inside: GREEN,
            gap: [
              [106, 0.34],
              [122, 0.3],
              [138, 0.2],
              [152, 0.2],
              [172, 0.3],
            ],
            lapelTo: 138,
            worn: tie(kit, dir, TIE, 147),
          }) +
          (dir === "left"
            ? sewn(patch, on.spot(0.2, 150))
            : sewn(pocket, on.spot(0.56, 134)) +
              sewn(patch, on.spot(-0.58, 150)) +
              sewn(patch, on.spot(0.58, 150)))),
  }) + shirtCollar(k, dir, dir === "up" ? COAT : GREEN);

/**
 * Cindrake "Lab Prodigy": the chemistry club's coat over a green shirt, its
 * goggles pushed up and the brew that worked in its fist.
 */
export const CINDRAKE: TailoredCostume = {
  bareWrists: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, SLACKS),
      ...holding(sleeves(view), heldFlask(view)),
      body: { over: (k) => coat(k, dir) },
      // As its flame needs them: before it in profile, on the hat layer in front.
      head: {
        over: (k) => strap(k, dir) + (dir === "left" ? goggles(k, dir) : ""),
      },
      ...(dir === "down" && { hat: { over: (k: Kit) => goggles(k, dir) } }),
    };
  },
};
