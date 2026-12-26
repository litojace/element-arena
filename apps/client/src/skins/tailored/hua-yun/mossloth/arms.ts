import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { OUT } from "../../wa-no-kokoro/mossloth/tea";
import { onOpenPalm } from "../open-palm";
import { pottedPine } from "../props/potted-pine";
import { INK, MOSS, PAW, PINE } from "./cloth";

/** Wide sleeves with the robe's own dark binding; the little pine on a palm. */
const { front, side } = ARM_POSES.mossloth;
const sleeves = sleevesPawOut(
  {
    fabric: MOSS,
    ink: INK,
    ease: [2.6, 4.4, 8],
    cuff: { fabric: PINE, share: 0.17, line: PINE.light },
    bow: 3.4,
    crush: 0.6,
  },
  { front, side, long: 0.74, out: OUT },
);
const HELD = {
  down: { palm: [49, 151], wrist: [60.6, 139], from: 1 },
  left: { palm: [49, 152], wrist: [64, 139], from: 1 },
} as const;
export const arms = (view: TailorView): TailoredLayers =>
  holding(
    sleeves(view),
    onOpenPalm(view.armsDir, HELD, PAW, (k, at) =>
      slungProp(
        "penjing",
        pottedPine(k, at, { ink: INK, way: view.armsDir === "up" ? -1 : 1 }),
      ),
    ),
  );
