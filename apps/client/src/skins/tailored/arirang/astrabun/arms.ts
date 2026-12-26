import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { closedOn, type ClosedPaw } from "../../closed-paw";
import { holding } from "../../holding";
import { endingAt, pairOfSleeves } from "../../pair-of-sleeves";
import type { SleeveCut } from "../../sleeve";
import type {
  Kit,
  TailoredLayer,
  TailoredLayers,
  TailorView,
} from "../../types";
import { peonyFan, type PeonyFan } from "../props/peony-fan";
import { GOLD, INK, JADE, PAW, WHITE } from "./cloth";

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
  down: { at: [142.6, 160], lean: 36, open: 140, r: 38 },
  left: { at: [95, 150], lean: -76, open: 132, r: 37 },
};
const peonies = (dir: keyof typeof FAN) => (k: Kit) =>
  slungProp("fan", peonyFan(k, { ...FAN[dir], ink: INK }));
/** Closed on the bare ribs over the rivet, out past the wide skirt. */
const GRIP: ClosedPaw = {
  fur: PAW,
  at: [143.6, 157.4],
  lean: FAN.down.lean,
  wrist: [137, 146],
  size: 1.05,
  behindCuff: true,
};
const fan = ({ dir, armsDir }: TailorView): TailoredLayer =>
  // In profile its own near paw is over the ribs already.
  armsDir === "left"
    ? { under: peonies("left") }
    : closedOn({ dir, arm: "armR" }, GRIP, peonies("down"));
export const arms = (view: TailorView): TailoredLayers => {
  // Its arms are never drawn from behind (TailorView.armsDir).
  const dir = view.armsDir === "left" ? "left" : "down",
    worn = sleeves({ ...view, dir });
  return view.arms === "raised" ? worn : holding(worn, { armR: fan(view) });
};
