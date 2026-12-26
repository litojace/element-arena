import type { Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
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
}
const HELD: Record<"down" | "left", Held> = {
  down: {
    wheel: [43.9, 122.3],
    foot: [66.9, 157.3],
    paw: [61.3, 148.3],
    wrist: [67.5, 134.9],
  },
  left: {
    wheel: [49.7, 122.3],
    foot: [69.7, 155.3],
    paw: [64.7, 145.3],
    wrist: [69.8, 135],
  },
};
const wheel = (view: TailorView): TailoredLayers => {
  // Its arms are never drawn from behind (TailorView.armsDir).
  const dir = view.armsDir === "left" ? "left" : "down",
    { wheel: at, foot, paw, wrist } = HELD[dir],
    lean = (Math.atan2(at[0] - foot[0], foot[1] - at[1]) * 180) / Math.PI;
  return inPawOut(view, { fur: PAW, at: paw, lean, wrist }, () =>
    slungProp("pinwheel", pinwheel({ at, foot, r: 15, ink: INK })),
  );
};
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), wheel(view));
