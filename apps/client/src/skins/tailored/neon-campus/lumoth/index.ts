import { line } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { BLOUSE, garment } from "../../alma-mexicana/garment";
import { skirt } from "../../alma-mexicana/skirt";
import { softBow } from "../../bow";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { pleated } from "../../pleats";
import type { Kit, TailoredCostume } from "../../types";
import { openFront } from "../props/open-front";
import { ribbing } from "../props/ribbing";
import { neckOf, shirtCollar } from "../props/shirt-collar";
import { slungCamera } from "./camera";
import { BLOUSE_WHITE, BOW, GREEN, INK, KHAKI } from "./cloth";

const LONG = 0.68;
const { front, side, far } = ARM_POSES.lumoth;
const sleeves = pairOfSleeves(
  {
    fabric: KHAKI,
    ink: INK,
    ease: [2.8, 4, 4],
    cuff: { fabric: KHAKI, share: 0.2, line: GREEN.base },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** Cropped at the waist, open on the blouse. */
const cardigan = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: BLOUSE,
    cloth: KHAKI,
    ink: INK,
    folds: [
      [-0.7, 128, 6],
      [0.72, 126, 6],
    ],
    sewnOn: (kit, on) =>
      ribbing(on, KHAKI, 141.4, 6) +
      line(on.level(137.4), GREEN.base, 1.5) +
      (dir === "up"
        ? ""
        : openFront(kit, on, dir, {
            cloth: KHAKI,
            inside: BLOUSE_WHITE,
            gap: [
              [106, 0.46],
              [124, 0.4],
              [150, 0.34],
            ],
            edge: GREEN.base,
          })),
  });
const pleatedSkirt = (k: Kit, dir: RedesignView) =>
  skirt(k, dir, {
    cloth: GREEN,
    waist: 141,
    hem: 164,
    flare: 11,
    sewnOn: (_, on) => {
      const pleats = pleated(on, 9);
      return (
        pleats.relief(140, 170, GREEN.deep, GREEN.light) +
        line(pleats.level(159), BLOUSE_WHITE.base, 1.8)
      );
    },
  });
const bow = (k: Kit, dir: RedesignView) =>
  dir === "up"
    ? ""
    : softBow(k, {
        cloth: BOW,
        edge: BOW.light,
        at: [neckOf(dir), 122],
        size: dir === "left" ? 0.62 : 0.72,
        loops: dir === "left" ? [0.7, 0.95] : [1, 1],
      });

/**
 * Lumoth "Photo Club Snap": a khaki cardigan over the club's pleats, and the
 * old film camera it takes everywhere.
 */
export const LUMOTH: TailoredCostume = {
  ownCrest: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        over: (k) =>
          pleatedSkirt(k, dir) +
          cardigan(k, dir) +
          slungCamera(k, dir) +
          shirtCollar(k, dir, BLOUSE_WHITE) +
          bow(k, dir),
      },
    };
  },
};
