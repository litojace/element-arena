import type { Pt } from "../../../../champion-redesign/kit";
import {
  FAR_REACH,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { endingAt, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { mapae } from "../props/mapae";
import { HEMP, INK, WHITE } from "./cloth";

/**
 * Wide hemp sleeves, out of one of which it lets the bronze token be seen: the
 * moment in every tale when the beggar turns out to be the king's inspector.
 */
const SLEEVE: SleeveCut = {
  fabric: HEMP,
  ink: INK,
  ease: [2.6, 4.6, 5.6],
  cuff: { fabric: WHITE, share: 0.14, line: HEMP.deep },
  bow: 3,
  crush: 0.75,
};
const LONG = 0.52;
const onArm = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LONG }, LONG);
const FRONT = onArm(REACH),
  NEAR = onArm(NEAR_REACH),
  FAR = onArm(FAR_REACH);
const token = (at: Pt, turn: number) => (k: Kit) =>
  heldUp(slungProp("mapae", mapae(k, { at, r: 13, turn, ink: INK })));
export const arms = ({ dir }: TailorView): TailoredLayers => {
  if (dir === "left") {
    const far = sleeved("far", FAR, SLEEVE, "under");
    return {
      armR: sleeved("near", NEAR, SLEEVE, "across"),
      armL: { ...far, under: token([50, 132], -8) },
    };
  }
  const r = sleeved("r", FRONT, SLEEVE, "under"),
    l = sleeved("l", otherArm(FRONT), SLEEVE, "under");
  return dir === "up"
    ? { armL: l, armR: { ...r, under: token([163, 118], 0) } }
    : { armR: r, armL: { ...l, under: token([37, 118], 0) } };
};
