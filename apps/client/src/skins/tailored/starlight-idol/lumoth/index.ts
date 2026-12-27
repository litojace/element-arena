import { dot, flat, line, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { clothFill } from "../../fabric";
import { seam } from "../../folds";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import { belt } from "../../stars-stripes/props/belt";
import { frontOf } from "../../stars-stripes/props/open-vest";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit, Piece, TailoredCostume, TailoredLayers } from "../../types";
import { lapels } from "../props/lapels";
import { GOLD, INK, VIOLET, WHITE } from "./cloth";
import { mirrorCap } from "./mirror-cap";

const LONG = 0.76;
const { front, side, far } = ARM_POSES.lumoth;
/** Close to the elbow, then wide open at the wrist. */
const sleeves = pairOfSleeves(
  {
    fabric: VIOLET,
    ink: INK,
    ease: [2.2, 2.2, 6.4],
    bow: 2,
    cuff: { fabric: WHITE, share: 0.12, line: GOLD.base },
  },
  {
    front: endingAt(front, LONG),
    near: endingAt(side, LONG),
    far: endingAt(far, LONG),
  },
);
/** Flared from the knee, a white wedge let into the outside of each hem. */
const flares = (dir: RedesignView): TailoredLayers => {
  const [left, right] = dir === "left" ? [88, 112] : [83, 117];
  const leg =
    (x: number, out: 1 | -1): Piece =>
    (k) =>
      k.form(
        `M${x - 12} 150H${x + 12}Q${x + 12.6} 160 ${x + 17} 170.4Q${x} 175 ${x - 17} 170.4Q${x - 12.6} 160 ${x - 12} 150Z`,
        clothFill(k, "leg", VIOLET, [x - 15, 158, x + 15, 166]),
        flat(
          `M${x + out * 9} 156L${x + out * 5} 175H${x + out * 19}Z`,
          WHITE.base,
        ) +
          line(
            `M${x + out * 9} 156L${x + out * 5} 175M${x + out * 9} 156L${x + out * 18} 171`,
            GOLD.base,
            1.3,
          ),
      );
  return {
    legL: { over: leg(left, -1) },
    legR: { over: leg(right, dir === "left" ? -1 : 1) },
  };
};
const suit = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)],
    c = frontOf(dir);
  return (
    seat(k, dir, VIOLET) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: VIOLET,
      ink: INK,
      sewnOn: () =>
        (dir === "up" ? "" : seam(on.down(c, 124, 164), VIOLET, 1.4)) +
        belt(on, dir, {
          v: 147,
          wide: 5.4,
          leather: GOLD,
          ink: INK,
          buckle:
            dot(0, 0, 6.6, 6.6, INK) +
            dot(0, 0, 5.2, 5.2, GOLD.base) +
            dot(0, 0, 2.9, 2.9, VIOLET.deep),
        }),
    }) +
    (dir === "up"
      ? path(
          "M74 108Q100 118 126 108L133 121Q116 128 100 126Q84 128 67 121Z",
          WHITE.base,
        )
      : lapels(k, dir, on, WHITE, [
          [0.14, 105],
          [0.02, 127],
          [0.5, 133],
          [0.92, 119],
          [0.6, 105],
        ])) +
    (dir === "up"
      ? ""
      : sewn(
          dot(0, 0, 3.4, 3.4, INK) + dot(0, 0, 2.3, 2.3, GOLD.base),
          on.spot(c, 128),
        ))
  );
};

/**
 * Lumoth "Disco Flutter": the brightest dancer of the seventies, in a violet
 * jumpsuit with flares and a cap laid with little mirrors.
 */
export const LUMOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view;
    return {
      ...flares(dir),
      ...sleeves(view),
      body: { over: (k) => suit(k, dir) },
      flame: {
        keep: "",
        over: (k) => mirrorCap(k, dir),
      },
    };
  },
};
