import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { onOpenPalm, type OnPalm } from "../../open-palm";
import { sleevesPawOut } from "../../paw-out";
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
/** The stand rests on the open palm. */
const STAND: Record<"down" | "left", OnPalm> = {
  down: { palm: [55, 153], wrist: [62, 140] },
  left: { palm: [60, 156], wrist: [65, 141] },
};
/** From the stand's tray down to its foot. */
const STAND_TALL = 13.4;
const dumplings = (view: TailorView): TailoredLayers =>
  onOpenPalm(view, STAND, { fur: PAW, size: 1.15 }, (k, [x, y]) =>
    slungProp("dango", dangoStand(k, { at: [x, y - STAND_TALL] })),
  );
/**
 * From the front its mallet stands up past the sleeve, which would leave only
 * the paw.
 */
export const MALLET = "M138 40V136H220V40Z";
export const arms = (view: TailorView): TailoredLayers => {
  // Its arms are never drawn from behind (TailorView.armsDir).
  const dir = view.armsDir === "left" ? "left" : "down",
    worn = holding(sleeves(view), dumplings(view));
  if (dir === "left" || view.arms === "raised") return worn;
  return {
    ...worn,
    armR: { ...worn.armR, keep: `${worn.armR?.keep ?? ""}${MALLET}` },
  };
};
