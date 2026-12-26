import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { inPawOut, sleevesPawOut } from "../../paw-out";
import { roundFan } from "../../props/round-fan";
import type { SleeveCut } from "../../sleeve";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { INK, NAVY, PAW, REED, STREAM, WHITE } from "./cloth";
import { firefly } from "./yukata";

/** Short wide sleeves, white inside, and a round fan in one paw. */
const SLEEVE: SleeveCut = {
  fabric: NAVY,
  ink: INK,
  ease: [2.6, 4.8, 8.6],
  cuff: { fabric: NAVY, share: 0.14, line: WHITE.base },
  bow: 3.6,
  crush: 0.55,
};
const { front, side } = ARM_POSES.lumoth;
const sleeves = sleevesPawOut(SLEEVE, { front, side, long: 0.66 });

interface Held {
  fan: Pt;
  foot: Pt;
  paw: Pt;
  wrist: Pt;
}
const HELD: Record<RedesignView, Held> = {
  down: {
    fan: [44.4, 115.9],
    foot: [69.4, 154.9],
    paw: [63, 144.9],
    wrist: [67.5, 135.9],
  },
  left: {
    fan: [49.8, 120.7],
    foot: [70.8, 156.7],
    paw: [64.2, 145.3],
    wrist: [69.8, 136],
  },
  up: {
    fan: [155.6, 115.9],
    foot: [130.6, 154.9],
    paw: [137, 144.9],
    wrist: [132.5, 135.9],
  },
};
/** Reeds by a stream at dusk, one firefly over them. */
const printed = (k: Kit) =>
  flat("M-24 6Q-8 1 4 5T24 4V24H-24Z", STREAM, 0.75) +
  line("M-20 9.6Q-8 6 2 9.4M-2 13Q8 10 18 12", "#ffffff", 1.2, 0.85) +
  line(
    "M-9 12Q-10 0 -6 -9M-6 11Q-5 2 -12 -5M-8 3Q-4 0 -1.6 0",
    "#2f6b57",
    1.8,
  ) +
  firefly(k, [5.6, -5], 2.4);
const fan = (view: TailorView): TailoredLayers => {
  const { fan: at, foot, paw, wrist } = HELD[view.dir],
    lean = (Math.atan2(at[0] - foot[0], foot[1] - at[1]) * 180) / Math.PI;
  return inPawOut(view, { fur: PAW, at: paw, lean, wrist }, (k) =>
    slungProp(
      "uchiwa",
      roundFan(k, {
        at,
        foot,
        r: 17,
        ink: INK,
        paper: { lit: "#f4fbff", base: "#a9cdf2", edge: REED },
        printed: printed(k),
      }),
    ),
  );
};
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), fan(view));
