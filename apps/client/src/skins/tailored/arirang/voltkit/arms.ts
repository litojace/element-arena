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
    drum: [43, 129],
    foot: [60, 160],
    paw: [54.6, 151],
    wrist: [61, 140],
  },
  left: {
    drum: [44, 132],
    foot: [60, 162],
    paw: [55, 153],
    wrist: [64, 140],
  },
  up: {
    drum: [157, 129],
    foot: [140, 160],
    paw: [145.4, 151],
    wrist: [139, 140],
  },
};
const drum = (view: TailorView): TailoredLayers => {
  const { drum: at, foot, paw, wrist } = HELD[view.armsDir],
    lean = (Math.atan2(at[0] - foot[0], foot[1] - at[1]) * 180) / Math.PI;
  return inPawOut(view, { fur: PAW, at: paw, lean, wrist, size: 0.9 }, (k) =>
    slungProp("sogo", sogo(k, { at, foot, r: 15, ink: INK })),
  );
};
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), drum(view));
