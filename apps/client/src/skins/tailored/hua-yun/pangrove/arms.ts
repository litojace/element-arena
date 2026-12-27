import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { onHoop } from "../hooked-paw";
import { teaBasket } from "../props/tea-basket";
import { AMBER, INK, PAW, TEA } from "./cloth";

/** Plain sleeves turned back in green; the basket hangs from one paw. */
const { front, side } = ARM_POSES.pangrove;
const sleeves = sleevesPawOut(
  {
    fabric: AMBER,
    ink: INK,
    ease: [2.6, 3.8, 5],
    cuff: { fabric: TEA, share: 0.18, line: TEA.light },
    bow: 3,
  },
  { front, side, long: 0.66 },
);
/** Where the hoop hangs, and the wrist above it. */
const HELD = {
  down: { hoop: [62.5, 145.9], wrist: [68.5, 133.9] },
  left: { hoop: [62.8, 146], wrist: [70.8, 134] },
} as const;
export const arms = (view: TailorView): TailoredLayers =>
  holding(
    sleeves(view),
    onHoop(view.armsDir, HELD, PAW, (k, at) =>
      slungProp("tea-basket", teaBasket(k, at, { ink: INK, size: 0.84 })),
    ),
  );
