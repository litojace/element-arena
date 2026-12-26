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
  down: { hoop: [56, 151], wrist: [62, 139] },
  left: { hoop: [57, 151], wrist: [65, 139] },
} as const;
export const arms = (view: TailorView): TailoredLayers =>
  holding(
    sleeves(view),
    onHoop(view.armsDir, HELD, PAW, (k, at) =>
      slungProp("tea-basket", teaBasket(k, at, { ink: INK, size: 0.84 })),
    ),
  );
