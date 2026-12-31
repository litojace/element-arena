import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import { endingAt, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import type { TailoredLayers, TailorView } from "../../types";
import { INK, LEATHER, LINEN, NIGHT } from "./cloth";

/** Close sleeves in leather bracers; past them its arms are bare. */
const SLEEVE: SleeveCut = {
  fabric: NIGHT,
  ink: INK,
  ease: [2.4, 2.8, 2.2],
  cuff: { fabric: LEATHER, share: 0.42, line: LINEN.base },
  crush: 0.6,
};
const LONG = 0.5;
const onArm = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LONG }, LONG);
const FRONT = onArm(REACH),
  NEAR = onArm(NEAR_REACH),
  FAR = onArm(FAR_REACH);
export const arms = ({ dir }: TailorView): TailoredLayers => {
  if (dir === "left")
    return {
      armR: sleeved("near", NEAR, SLEEVE, "across"),
      armL: sleeved("far", FAR, SLEEVE, "under"),
    };
  const r = sleeved("r", FRONT, SLEEVE, "under"),
    l = sleeved("l", otherArm(FRONT), SLEEVE, "under");
  return { armR: r, armL: l };
};
