import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { onOpenPalm } from "../open-palm";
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
/** The bowl stands on the palm. */
const HELD = {
  down: { palm: [47, 151], wrist: [61, 140], from: 1 },
  left: { palm: [46, 152], wrist: [64, 139], from: 1 },
} as const;
export const arms = (view: TailorView): TailoredLayers =>
  holding(
    sleeves(view),
    onOpenPalm(view.armsDir, HELD, PAW, (k, [x, y]) =>
      slungProp("tangyuan", tangyuan(k, [x, y - 13], INK)),
    ),
  );
