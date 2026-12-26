import type { Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { inPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { courtArms } from "../arms";
import { GILT } from "../metal";
import { chariotWheel } from "../props/chariot-wheel";
import { INK, PAW, SCALE, STORM } from "./cloth";

/** Short sleeves of the same leather as the scales, bare forearms. */
const { front, side } = ARM_POSES.voltkit;
const sleeves = courtArms({
  paw: PAW,
  front,
  side,
  long: 0.46,
  sleeve: {
    fabric: SCALE,
    ink: INK,
    ease: [2.6, 3.6, 4.4],
    cuff: {
      fabric: GILT,
      share: 0.24,
    },
    bow: 3,
  },
});
/** The wheel's hub, and the rim where the paw is closed on it. */
const HELD: Record<"down" | "left", { hub: Pt; paw: Pt; wrist: Pt }> = {
  down: { hub: [49.6, 133.3], paw: [60.6, 144.3], wrist: [67.7, 133.3] },
  left: { hub: [53.6, 132.7], paw: [64.6, 143.7], wrist: [70.3, 133.4] },
};
const R = 15.6;
export const arms = (view: TailorView): TailoredLayers => {
  const { armsDir } = view,
    { hub, paw, wrist } = HELD[armsDir === "left" ? "left" : "down"],
    behind = armsDir === "up",
    at = ([x, y]: Pt): Pt => (behind ? [200 - x, y] : [x, y]);
  return holding(
    sleeves(view),
    inPawOut(
      view,
      {
        fur: PAW,
        // The rim runs over its wrist.
        crossed: true,
        at: at(paw),
        lean: behind ? -45 : 45,
        wrist: at(wrist),
      },
      (k) =>
        slungProp(
          "chariot-wheel",
          chariotWheel(k, { at: at(hub), r: R, ink: INK, stone: STORM }),
        ),
    ),
  );
};
