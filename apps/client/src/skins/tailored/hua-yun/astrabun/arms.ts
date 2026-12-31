import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { onOpenPalm } from "../../open-palm";
import { MALLET, malletInPaw } from "../../own-mallet";
import { medicineMortar } from "../props/medicine-mortar";
import { GILT, HANDLE, INK, PAW, RED } from "./cloth";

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
  { front: hold!, side: holdSide!, long: 0.56, longNear: 0.68 },
);
const HELD = {
  down: { palm: [58.6, 147.5], wrist: [68.5, 135.9] },
  left: { palm: [57.7, 148.1], wrist: [69.8, 136] },
} as const;
export const arms = (view: TailorView): TailoredLayers => {
  // Its arms are never drawn from behind (TailorView.armsDir).
  const dir = view.armsDir === "left" ? "left" : "down",
    mortar = onOpenPalm(view, HELD, { fur: PAW }, (k, at) =>
      slungProp("mortar", medicineMortar(k, at, { ink: INK })),
    ),
    sleeved = sleeves({ ...view, dir }),
    worn = holding(sleeved, mortar);
  if (dir === "left" || view.arms === "raised") return worn;
  if (view.dir === "down")
    return holding(sleeved, {
      ...mortar,
      armR: malletInPaw({
        fur: PAW,
        ink: INK,
        wood: HANDLE,
        at: [139, 147.8],
        lean: 22.3,
        wrist: [137, 137.4],
        handle: [
          [147, 132],
          [133.9, 164.2],
        ],
      }),
    });
  // From behind its own paw is right: the handle is beyond it.
  return {
    ...worn,
    armR: { ...worn.armR, keep: `${worn.armR?.keep ?? ""}${MALLET}` },
  };
};
