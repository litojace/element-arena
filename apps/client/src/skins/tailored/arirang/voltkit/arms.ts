import type { Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { inPawOut, sleevesPawOut } from "../../paw-out";
import type { SleeveCut } from "../../sleeve";
import type { TailoredLayers, TailorView } from "../../types";
import { sogo } from "../props/sogo";
import { BLUE, INK, PAW, WHITE } from "./cloth";

/** White sleeves with blue ends, and the small drum in the paw that does not strike. */
const SLEEVE: SleeveCut = {
  fabric: WHITE,
  ink: INK,
  ease: [2.6, 4.4, 5],
  cuff: { fabric: BLUE, share: 0.2 },
  bow: 3,
  crush: 0.55,
};
const { front, side } = ARM_POSES.voltkit;
const sleeves = sleevesPawOut(SLEEVE, { front, side, long: 0.66 });
interface Held {
  drum: Pt;
  foot: Pt;
  paw: Pt;
  wrist: Pt;
}
const HELD: Record<RedesignView, Held> = {
  down: {
    drum: [49.5, 123.9],
    foot: [66.5, 154.9],
    paw: [61.1, 145.9],
    wrist: [67.5, 134.9],
  },
  left: {
    drum: [50.2, 126.4],
    foot: [66.2, 156.4],
    paw: [61.2, 147.4],
    wrist: [69.8, 135],
  },
  up: {
    drum: [150.5, 123.9],
    foot: [133.5, 154.9],
    paw: [138.9, 145.9],
    wrist: [132.5, 134.9],
  },
};
const drum = (view: TailorView): TailoredLayers => {
  const { drum: at, foot, paw, wrist } = HELD[view.armsDir],
    lean = (Math.atan2(at[0] - foot[0], foot[1] - at[1]) * 180) / Math.PI;
  return inPawOut(view, { fur: PAW, at: paw, lean, wrist }, (k) =>
    slungProp("sogo", sogo(k, { at, foot, r: 15, ink: INK })),
  );
};
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), drum(view));
