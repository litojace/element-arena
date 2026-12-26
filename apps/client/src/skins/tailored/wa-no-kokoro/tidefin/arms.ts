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
    wheel: [37, 128],
    foot: [60, 163],
    paw: [54.4, 154],
    wrist: [61, 140],
  },
  left: {
    wheel: [40, 133],
    foot: [60, 166],
    paw: [55, 156],
    wrist: [64, 140],
  },
};
const wheel = ({ armsDir }: TailorView): TailoredLayers => {
  // Its arms are never drawn from behind (TailorView.armsDir).
  const dir = armsDir === "left" ? "left" : "down",
    { wheel: at, foot, paw, wrist } = HELD[dir],
    lean = (Math.atan2(at[0] - foot[0], foot[1] - at[1]) * 180) / Math.PI;
  return inPawOut(
    dir,
    { fur: PAW, at: paw, lean, back: 1, wrist, size: 0.88 },
    () => slungProp("pinwheel", pinwheel({ at, foot, r: 15, ink: INK })),
  );
};
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), wheel(view));
