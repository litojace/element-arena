import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import type { TailoredLayers, TailorView } from "../../types";
import { peonyFan, type PeonyFan } from "../props/peony-fan";
import { GOLD, INK, JADE, WHITE } from "./cloth";

/** Round sleeves with the court jacket's white cuffs, a line of gold on them. */
const SLEEVE: SleeveCut = {
  fabric: JADE,
  ink: INK,
  ease: [2.6, 5, 5.6],
  cuff: { fabric: WHITE, share: 0.26, line: GOLD.base },
  bow: 4,
  crush: 0.55,
};
const LONG = 0.68;
const { front, hold, holdSide } = ARM_POSES.astrabun;
const sleeves = pairOfSleeves(SLEEVE, {
  front: endingAt(hold!, LONG),
  left: endingAt(front, LONG),
  near: endingAt(holdSide!, LONG),
});
/** The great fan, in the paw that held the mallet. */
const FAN: Record<"down" | "left", Omit<PeonyFan, "ink">> = {
  down: { at: [135, 153], lean: 62, open: 146, r: 39 },
  left: { at: [95, 150], lean: -76, open: 132, r: 37 },
};
const fan = ({ armsDir }: TailorView): TailoredLayers => {
  // Its arms are never drawn from behind (TailorView.armsDir).
  const open = FAN[armsDir === "left" ? "left" : "down"];
  return {
    armR: {
      under: (k) => slungProp("fan", peonyFan(k, { ...open, ink: INK })),
    },
  };
};
export const arms = (view: TailorView): TailoredLayers => {
  const dir = view.armsDir === "left" ? "left" : "down",
    worn = sleeves({ ...view, dir });
  return view.arms === "raised" ? worn : holding(worn, fan(view));
};
