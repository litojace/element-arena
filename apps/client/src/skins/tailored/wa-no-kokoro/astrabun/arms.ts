import type { Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { inPawOut, sleevesPawOut } from "../../paw-out";
import { dangoStand } from "../../props/dango-stand";
import type { SleeveCut } from "../../sleeve";
import type { TailoredLayers, TailorView } from "../../types";
import { EVENING, INK, MOONLIT, PAW, VERMILION } from "./cloth";

/**
 * The kimono's wide sleeves: one paw keeps the mallet that pounds the rice, the
 * other holds out the dumplings made of it.
 */
const SLEEVE: SleeveCut = {
  fabric: MOONLIT,
  ink: INK,
  ease: [2.6, 4.6, 8],
  cuff: { fabric: EVENING, share: 0.12, line: VERMILION.base },
  bow: 4,
  crush: 0.5,
};
const { hold, holdSide } = ARM_POSES.astrabun;
const sleeves = sleevesPawOut(SLEEVE, {
  front: hold!,
  side: holdSide!,
  long: 0.66,
});
interface Held {
  stand: Pt;
  paw: Pt;
  wrist: Pt;
  back: 1 | -1;
}
const FRONT: Held = {
  stand: [56, 138],
  paw: [57, 154],
  wrist: [62, 140],
  back: 1,
};
const HELD: Record<RedesignView, Held> = {
  down: FRONT,
  left: { stand: [62, 141], paw: [62, 157], wrist: [64, 140], back: 1 },
  // Its arms are turned over from behind, as from the front.
  up: FRONT,
};
const dumplings = (view: TailorView): TailoredLayers => {
  const { stand, paw, wrist, back } = HELD[view.dir];
  return inPawOut(
    view.armsDir,
    { fur: PAW, at: paw, lean: 0, back, wrist, size: 0.88 },
    (k) => slungProp("dango", dangoStand(k, { at: stand })),
  );
};
/**
 * From the front its mallet stands up past the sleeve, which would leave only
 * the paw.
 */
export const MALLET = "M138 40V136H220V40Z";
export const arms = (view: TailorView): TailoredLayers => {
  // Its arms are never drawn from behind (TailorView.armsDir).
  const dir = view.armsDir === "left" ? "left" : "down",
    worn = holding(sleeves({ ...view, dir }), dumplings(view));
  if (dir === "left" || view.arms === "raised") return worn;
  return {
    ...worn,
    armR: { ...worn.armR, keep: `${worn.armR?.keep ?? ""}${MALLET}` },
  };
};
