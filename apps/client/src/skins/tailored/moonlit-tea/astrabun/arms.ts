import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { MALLET, MALLET_AHEAD, malletInPaw } from "../../own-mallet";
import type { TailoredLayers, TailorView } from "../../types";
import { INDIGO } from "../cloth";
import { robeSleeves, SLEEVES } from "../costume";
import { INK } from "./blossom";

export const dye = INDIGO.pale;
const { front, hold, holdSide } = ARM_POSES.astrabun;
const sleeves = robeSleeves(dye, INK, SLEEVES.wide, {
  front: hold!,
  left: front,
  near: holdSide!,
});
/** Its own mitt and mallet, as this skin tints them. */
const MITT = { lit: "#ffffff", mid: "#fdeef3", deep: "#e8bccb", ink: INK },
  WOOD = { base: "#c08648", ink: "#5d2f22" };
/** Wide sleeves, and its own mallet in the paw that always holds it. */
export const arms = (view: TailorView): TailoredLayers => {
  // Its arms are never drawn from behind (TailorView.armsDir).
  const dir = view.armsDir === "left" ? "left" : "down",
    worn = sleeves({ ...view, dir });
  if (view.arms === "raised") return worn;
  if (view.dir === "down")
    return holding(worn, {
      armR: malletInPaw({
        fur: MITT,
        ink: INK,
        wood: WOOD,
        at: [137.2, 148.4],
        lean: 21,
        wrist: [136.8, 137.6],
        handle: [
          [142, 137],
          [131.4, 164.8],
        ],
      }),
    });
  // From the side and from behind its own paw is right.
  const whole = dir === "left" ? MALLET_AHEAD : MALLET;
  return {
    ...worn,
    armR: { ...worn.armR, keep: `${worn.armR?.keep ?? ""}${whole}` },
  };
};
