import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { onOpenPalm, type OnPalm } from "../../open-palm";
import { MALLET, malletInPaw } from "../../own-mallet";
import { sleevesPawOut } from "../../paw-out";
import { dangoStand } from "../../props/dango-stand";
import type { SleeveCut } from "../../sleeve";
import type { TailoredLayers, TailorView } from "../../types";
import { EVENING, INK, MOONLIT, PAW, VERMILION } from "./cloth";

/**
 * The kimono's wide sleeves: one paw keeps the mallet that pounds the rice, the
 * other holds out the dumplings made of it.
 */
const SLEEVE: SleeveCut = {
  fabric: MOONLIT,
  ink: INK,
  ease: [2.6, 4.6, 8],
  cuff: { fabric: EVENING, share: 0.12, line: VERMILION.base },
  bow: 4,
  crush: 0.5,
};
const { hold, holdSide } = ARM_POSES.astrabun;
const sleeves = sleevesPawOut(SLEEVE, {
  front: hold!,
  side: holdSide!,
  long: 0.55,
  longNear: 0.66,
});
/** The stand rests on the open palm. */
const STAND: Record<"down" | "left", OnPalm> = {
  down: { palm: [61.5, 147.9], wrist: [68.5, 134.9] },
  left: { palm: [65.8, 151], wrist: [70.8, 136] },
};
/** From the stand's tray down to its foot. */
const STAND_TALL = 13.4;
const dumplings = (view: TailorView): TailoredLayers =>
  onOpenPalm(view, STAND, { fur: PAW }, (k, [x, y]) =>
    slungProp("dango", dangoStand(k, { at: [x, y - STAND_TALL] })),
  );
export const arms = (view: TailorView): TailoredLayers => {
  // Its arms are never drawn from behind (TailorView.armsDir).
  const dir = view.armsDir === "left" ? "left" : "down",
    dumpling = dumplings(view),
    worn = holding(sleeves(view), dumpling);
  if (dir === "left" || view.arms === "raised") return worn;
  if (view.dir === "down")
    return holding(sleeves(view), {
      ...dumpling,
      armR: malletInPaw({
        fur: PAW,
        ink: INK,
        wood: { base: "#b98a4c", ink: "#3b2412" },
        at: [139, 147.8],
        lean: 21,
        wrist: [135.4, 136.6],
        handle: [
          [147, 132],
          [133.7, 164.6],
        ],
      }),
    });
  // From behind its own paw is right: the handle is beyond it.
  return {
    ...worn,
    armR: { ...worn.armR, keep: `${worn.armR?.keep ?? ""}${MALLET}` },
  };
};
