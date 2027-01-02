import { bandFrontEnd, edgeOn } from "../../props/edge-on";
import { dot, group, path } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT } from "../../alma-mexicana/garment";
import { standingRound } from "../../alma-mexicana/props/round-crown";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { TiltedRing } from "../../props/tilted-ring";
import { headband } from "../../starlight-idol/props/headband";
import { belt } from "../../stars-stripes/props/belt";
import { inMalletPaw } from "../../stars-stripes/props/mallet-paw";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredCostume } from "../../types";
import { cape } from "../props/cape";
import { FURS } from "../props/furs";
import { stripe } from "../props/suit";
import { INK, MIDNIGHT, MOON, PEARL } from "./cloth";
import { moonHammer } from "./moon-hammer";

const { front, hold, holdSide } = ARM_POSES.astrabun;
const LONG = 0.7;
const sleeves = pairOfSleeves(
  {
    fabric: MIDNIGHT,
    ink: INK,
    ease: [3, 4, 3.4],
    cuff: { fabric: PEARL, share: 0.2, line: "#ffffff" },
  },
  {
    front: endingAt(hold!, LONG),
    left: endingAt(front, LONG),
    near: endingAt(holdSide!, LONG),
  },
);
/** A crescent lying on its back, its horns up. */
const CRESCENT =
  "M-9.4 -9Q-10.6 3 0 3.4Q10.6 3 9.4 -9Q6.4 -2.4 0 -2.4Q-6.4 -2.4 -9.4 -9Z";
const button =
  dot(0, 0, 5.6, 5.6, INK) +
  dot(0, 0, 4.2, 4.2, MOON) +
  dot(-1.2, -1.3, 1.3, 1.3, "#ffffff");
const capelet = (k: Kit, dir: RedesignView) =>
  cape(k, dir, {
    cloth: PEARL,
    trim: MIDNIGHT,
    hem: 126,
    clasp: { art: button, v: 119 },
  });
const suit = (k: Kit, dir: RedesignView) =>
  seat(k, dir, MIDNIGHT) +
  garment(k, dir, {
    cut: SHIRT,
    cloth: MIDNIGHT,
    ink: INK,
    backSeam: true,
    sewnOn: (_, on) =>
      stripe(on.level(156), PEARL, 2.2) +
      belt(on, dir, {
        v: 147,
        wide: 5.6,
        leather: PEARL,
        ink: INK,
        buckle: group(button, "scale(.96)"),
      }),
  }) +
  (dir === "up" ? capelet(k, dir) : "");
const BAND: TiltedRing = {
  head: "astrabun",
  brow: 66,
  nape: 73,
  tall: 4.8,
  thick: 0.5,
};
const crescentBand = (k: Kit, dir: RedesignView) =>
  headband(k, dir, BAND, MIDNIGHT) +
  (dir === "left"
    ? edgeOn(bandFrontEnd(BAND), {
        shape: CRESCENT,
        wall: "#b98a3a",
        face: path(CRESCENT, MOON, ' stroke-linejoin="round"'),
        deep: 1.6,
        wide: 0.5,
      })
    : standingRound(
        dir,
        BAND,
        dir === "up"
          ? []
          : [
              {
                art: group(
                  path(CRESCENT, MOON, ' stroke-linejoin="round"'),
                  "scale(1.1)",
                ),
                u: 0,
              },
            ],
        0,
      ));

/**
 * Astrabun "Moon Blink": here and gone between two moonbeams, in midnight
 * satin and a pearl capelet, a piece of the moon on its hammer.
 */
export const ASTRABUN: TailoredCostume = {
  heldOff: true,
  onShoulders: true,
  dress: (view) => {
    const { dir } = view,
      worn = sleeves(view);
    return {
      ...trousersOf(dir, MIDNIGHT),
      ...worn,
      armR: {
        ...inMalletPaw(view, worn.armR, FURS.astrabun, () => ""),
        under: (k) =>
          inMalletPaw(view, worn.armR, FURS.astrabun, (at) => moonHammer(k, at))
            .under!(k),
      },
      body: { over: (k) => suit(k, dir) },
      ...(dir !== "up" && { shoulder: { over: (k: Kit) => capelet(k, dir) } }),
      flame: { keep: "", over: (k) => crescentBand(k, dir) },
    };
  },
};
