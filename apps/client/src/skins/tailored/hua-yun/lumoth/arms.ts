import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { onStick } from "../held-out";
import { tangyuan } from "../props/tangyuan";
import { GOLD, INK, IVORY, PAW, VERMILION } from "./cloth";

/** Straight sleeves with ivory cuffs; a bowl held level in one paw. */
const { front, side } = ARM_POSES.lumoth;
const sleeves = sleevesPawOut(
  {
    fabric: VERMILION,
    ink: INK,
    ease: [2.6, 4.2, 6.4],
    cuff: { fabric: IVORY, share: 0.18, line: GOLD },
    bow: 3,
  },
  { front, side, long: 0.62 },
);
/** `top` is the middle of the bowl's mouth. */
const HELD = {
  down: {
    top: [45, 143],
    foot: [48, 160],
    paw: [55.4, 149],
    wrist: [61, 139],
    back: 1,
  },
  left: {
    top: [44, 144],
    foot: [47, 161],
    paw: [54.4, 150],
    wrist: [64, 138],
    back: 1,
  },
} as const;
export const arms = (view: TailorView): TailoredLayers =>
  holding(
    sleeves(view),
    onStick(view.armsDir, HELD, PAW, (k, { top }) =>
      slungProp("tangyuan", tangyuan(k, top, INK)),
    ),
  );
