import type { Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { inPawOut, sleevesPawOut } from "../../paw-out";
import { pinwheel } from "../../props/pinwheel";
import type { SleeveCut } from "../../sleeve";
import type { TailoredLayers, TailorView } from "../../types";
import { INK, PAW, SKY, WHITE } from "./cloth";

/** Loose sleeves past the elbow, and a pinwheel in the paw that does not strike. */
const SLEEVE: SleeveCut = {
  fabric: SKY,
  ink: INK,
  ease: [2.4, 3.6, 5.4],
  cuff: { fabric: SKY, share: 0.16, line: WHITE.base },
  bow: 3,
  crush: 0.55,
};
const { front, side } = ARM_POSES.tidefin;
const sleeves = sleevesPawOut(SLEEVE, { front, side, long: 0.62 });
interface Held {
  wheel: Pt;
  foot: Pt;
  paw: Pt;
  wrist: Pt;
  back: 1 | -1;
}
const HELD: Record<RedesignView, Held> = {
  down: {
    wheel: [37, 128],
    foot: [60, 163],
    paw: [54.4, 154],
    wrist: [61, 140],
    back: 1,
  },
  left: {
    wheel: [40, 133],
    foot: [60, 166],
    paw: [55, 156],
    wrist: [64, 140],
    back: 1,
  },
  up: {
    wheel: [163, 128],
    foot: [140, 163],
    paw: [145.6, 154],
    wrist: [139, 140],
    back: -1,
  },
};
const wheel = (dir: RedesignView): TailoredLayers => {
  const { wheel: at, foot, paw, wrist, back } = HELD[dir],
    lean = (Math.atan2(at[0] - foot[0], foot[1] - at[1]) * 180) / Math.PI;
  return inPawOut(
    dir,
    { fur: PAW, at: paw, lean, back, wrist, size: 0.88 },
    () => slungProp("pinwheel", pinwheel({ at, foot, r: 15, ink: INK })),
  );
};
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), wheel(view.dir));
