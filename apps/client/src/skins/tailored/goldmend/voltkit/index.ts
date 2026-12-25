import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import {
  armIn,
  type RestingArm,
} from "../../../../champion-redesign/plush/arm-rest";
import { UNDER_SHOULDER } from "../../../../champion-redesign/plush/joints";
import { VOLTKIT_TAIL } from "../../../../champion-redesign/plush/voltkit";
import { raisedArm, sleeved, type SleeveCut } from "../../sleeve";
import type { TailoredCostume, TailoredLayer, TailorView } from "../../types";
import { mantle } from "../../vestment/mantle";
import { rings } from "../../vestment/rings";
import { slipper } from "../../vestment/slipper";
import { thunderBell } from "./bell";
import { headgear } from "./head";
import { collar, cope, robe, wings } from "./vestment";
import { INK, IVORY, STORM_SILK, WARE } from "./ware";

/** Wide silk sleeves, the storm showing at the hem. */
const SLEEVE: SleeveCut = {
  fabric: IVORY,
  ink: INK,
  ease: [1.8, 2.6, 6.4],
  cuff: { fabric: STORM_SILK, share: 0.34, line: "#ffdf7e" },
};
const arms = (view: TailorView) => {
  const { dir } = view,
    poses = ARM_POSES.voltkit,
    raised = view.arms === "raised";
  const inSleeve = (
    name: string,
    arm: Pick<RestingArm, "spine" | "wrist">,
    sewn: "under" | "across" = "under",
  ) => sleeved(name, arm, SLEEVE, sewn);
  const holding = (layer: TailoredLayer) => ({
    ...layer,
    under: thunderBell(view),
  });
  if (dir === "left")
    return {
      armR: inSleeve(
        "near",
        raised ? raisedArm([105, 126], 38) : armIn(poses, dir),
        "across",
      ),
      ...(!raised && { armL: holding(inSleeve("far", poses.far)) }),
    };
  const up = (way: 1 | -1) =>
    raisedArm(
      [100 + way * (UNDER_SHOULDER[0] - 100), UNDER_SHOULDER[1]],
      0,
      way,
      4,
    );
  const right = inSleeve("r", raised ? up(1) : armIn(poses, dir)),
    left = inSleeve("l", raised ? up(-1) : armIn(poses, dir, true));
  return dir === "up"
    ? { armR: holding(right), armL: left }
    : { armR: right, armL: holding(left) };
};

/**
 * Voltkit "Thunderglaze": an angel of the storm in white ware and gold. A
 * pleated alb, a storm-blue panel, a mantle of porcelain petals, a veil under
 * a diadem with a gold bolt, and the Thunder Bell in its yoke.
 *
 * - Stage I: the vestment, the diadem and veil, the bell.
 * - Stage II: its halo, a second row of petals, a cope to the floor, its own
 *   wings feathered in porcelain.
 * - Stage III: a halo with bolts for rays, great wings, the sun on the cope.
 */
export const THUNDERGLAZE: TailoredCostume = {
  whole: true,
  earThrough: true,
  dress(view) {
    const side = view.dir === "left",
      back = view.dir === "up";
    return {
      ...arms(view),
      ...headgear(view),
      legL: { over: (k) => slipper(k, "shoe", side ? 88 : 83, WARE) },
      legR: { over: (k) => slipper(k, "shoe", side ? 112 : 117, WARE) },
      wings: wings(view),
      tail: { over: () => rings(VOLTKIT_TAIL, 2 + view.stage, INK, WARE) },
      backpiece: cope(view),
      body: { over: robe(view) },
      // From behind the mantle lies over the cope, with the collar.
      ...(!back && { shoulder: { over: (k) => mantle(k, view, WARE) } }),
      scarf: {
        over: (k) => (back ? mantle(k, view, WARE) : "") + collar(view)(k),
      },
    };
  },
};
