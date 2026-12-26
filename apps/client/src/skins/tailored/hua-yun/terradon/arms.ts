import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { onOpenPalm } from "../open-palm";
import { clayHorse } from "../props/clay-horse";
import { INK, PAW, RED, ROBE, STUD } from "./cloth";

/** The robe's sleeves, rolled thick at the wrist; a clay horse on one palm. */
const { front, side } = ARM_POSES.terradon;
const sleeves = sleevesPawOut(
  {
    fabric: ROBE,
    ink: INK,
    ease: [2.8, 3.6, 4.4],
    cuff: { fabric: RED, share: 0.2, line: STUD },
    bow: 3,
  },
  { front, side, long: 0.68 },
);
const HELD = {
  down: { palm: [48, 153], wrist: [61, 141], from: 1 },
  left: { palm: [48, 154], wrist: [64, 141], from: 1 },
} as const;
export const arms = (view: TailorView): TailoredLayers =>
  holding(
    sleeves(view),
    onOpenPalm(view.armsDir, HELD, PAW, (k, at) =>
      slungProp(
        "clay-horse",
        clayHorse(k, at, {
          ink: INK,
          saddle: RED.base,
          way: view.armsDir === "up" ? -1 : 1,
        }),
      ),
    ),
  );
