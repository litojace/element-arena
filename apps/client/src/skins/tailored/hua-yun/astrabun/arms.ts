import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { MALLET } from "../../wa-no-kokoro/astrabun/arms";
import { onOpenPalm } from "../open-palm";
import { medicineMortar } from "../props/medicine-mortar";
import { GILT, INK, PAW, RED } from "./cloth";

/**
 * Narrow red sleeves bound in gold: its own mallet in one paw, and on the
 * other the mortar the moon's rabbit pounds medicine in.
 */
const { hold, holdSide } = ARM_POSES.astrabun;
const sleeves = sleevesPawOut(
  {
    fabric: RED,
    ink: INK,
    ease: [2.6, 3.2, 3.2],
    cuff: { fabric: GILT, share: 0.3, line: GILT.deep },
    bow: 2.4,
  },
  { front: hold!, side: holdSide!, long: 0.68 },
);
const HELD = {
  down: { palm: [51, 154], wrist: [62, 141], from: 1 },
  left: { palm: [50, 155], wrist: [64, 141], from: 1 },
} as const;
export const arms = (view: TailorView): TailoredLayers => {
  // Its arms are never drawn from behind (TailorView.armsDir).
  const dir = view.armsDir === "left" ? "left" : "down",
    worn = holding(
      sleeves({ ...view, dir }),
      onOpenPalm(dir, HELD, PAW, (k, at) =>
        slungProp("mortar", medicineMortar(k, at, { ink: INK })),
      ),
    );
  if (dir === "left" || view.arms === "raised") return worn;
  return {
    ...worn,
    armR: { ...worn.armR, keep: `${worn.armR?.keep ?? ""}${MALLET}` },
  };
};
