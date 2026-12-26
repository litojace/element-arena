import type { Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { inPawOut, sleevesPawOut } from "../../paw-out";
import type { SleeveCut } from "../../sleeve";
import type { TailoredLayers, TailorView } from "../../types";
import { tewak } from "../props/tewak";
import { INK, PAW, WHITE } from "./cloth";

/** Narrow white sleeves, and the float held by its rope in the paw that does not strike. */
const SLEEVE: SleeveCut = {
  fabric: WHITE,
  ink: INK,
  ease: [2.4, 2.8, 2.6],
  cuff: { fabric: WHITE, share: 0.14 },
  bow: 2.4,
  crush: 0.6,
};
const { front, side } = ARM_POSES.tidefin;
const sleeves = sleevesPawOut(SLEEVE, {
  front,
  side,
  long: 0.62,
  out: {
    front: {
      spine: [
        [112, 119.6, 6.2],
        [123, 120.4, 7],
        [133, 124.6, 6.6],
        [140, 131, 5.6],
      ],
      wrist: 1,
    },
    side: {
      spine: [
        [88, 120, 6.2],
        [78, 121.6, 6.8],
        [68, 125.6, 6.4],
        [61, 131.4, 5.4],
      ],
      wrist: 1,
    },
  },
});
interface Held {
  float: Pt;
  paw: Pt;
  wrist: Pt;
}
const HELD: Record<"down" | "left", Held> = {
  down: { float: [50.6, 141.2], paw: [60, 135.2], wrist: [67, 127.8] },
  left: { float: [51.8, 142.2], paw: [60.8, 136.2], wrist: [67.8, 128.2] },
};
const float = (view: TailorView): TailoredLayers => {
  // Its arms are never drawn from behind (TailorView.armsDir).
  const dir = view.armsDir === "left" ? "left" : "down",
    { float: at, paw, wrist } = HELD[dir];
  return inPawOut(view, { fur: PAW, at: paw, lean: -24, wrist }, (k) =>
    slungProp("tewak", tewak(k, { at, r: 14.6, ink: INK, small: view.small })),
  );
};
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), float(view));
