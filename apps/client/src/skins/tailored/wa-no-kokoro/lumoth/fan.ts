import { flat, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import type { SleevedArm } from "../../pair-of-sleeves";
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
const OUT: Record<"front" | "side", SleevedArm> = {
  front: {
    spine: [
      [112, 119.6, 6.2],
      [123, 122.4, 7.2],
      [132, 130, 6.8],
      [138, 140, 5.8],
    ],
    wrist: 1,
  },
  side: {
    spine: [
      [88, 120, 6.2],
      [79, 124, 6.8],
      [70, 131, 6.6],
      [65, 140, 5.4],
    ],
    wrist: 1,
  },
};
const sleeves = sleevesPawOut(SLEEVE, { front, side, long: 0.66, out: OUT });

interface Held {
  fan: Pt;
  foot: Pt;
  paw: Pt;
  wrist: Pt;
  back: 1 | -1;
}
const HELD: Record<RedesignView, Held> = {
  down: {
    fan: [36, 124],
    foot: [61, 163],
    paw: [54.6, 153],
    wrist: [61, 141],
    back: 1,
  },
  left: {
    fan: [41, 130],
    foot: [62, 166],
    paw: [55.4, 154.6],
    wrist: [64, 141],
    back: 1,
  },
  up: {
    fan: [164, 124],
    foot: [139, 163],
    paw: [145.4, 153],
    wrist: [139, 141],
    back: -1,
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
const fan = (dir: RedesignView): TailoredLayers => {
  const { fan: at, foot, paw, wrist, back } = HELD[dir],
    lean = (Math.atan2(at[0] - foot[0], foot[1] - at[1]) * 180) / Math.PI;
  return inPawOut(
    dir,
    { fur: PAW, at: paw, lean, back, wrist, size: 0.88 },
    (k) =>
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
  holding(sleeves(view), fan(view.dir));
