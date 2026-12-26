import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredLayers, TailorView } from "../../types";
import { onStick } from "../held-out";
import { stick } from "../props/bamboo-stick";
import { firecrackers } from "../props/firecrackers";
import { GOLD, INK, NIGHT, PAW, SCARLET } from "./cloth";

/** Padded sleeves, their cuffs of the same brocade as the hem. */
const { front, side } = ARM_POSES.voltkit;
const sleeves = sleevesPawOut(
  {
    fabric: SCARLET,
    ink: INK,
    ease: [2.8, 3.8, 4.8],
    cuff: { fabric: NIGHT, share: 0.2, line: GOLD.gold },
    bow: 3,
  },
  { front, side, long: 0.64 },
);
const HELD = {
  down: {
    top: [36, 111],
    foot: [61, 163],
    paw: [54.8, 150.4],
    wrist: [61, 140],
    back: 1,
  },
  left: {
    top: [37, 115],
    foot: [61, 165],
    paw: [54.8, 152.4],
    wrist: [64, 140],
    back: 1,
  },
} as const;
/** The string hangs from the stick's tip, clear of the paw. */
const string = ({ armsDir, small }: TailorView): TailoredLayers =>
  onStick(armsDir, HELD, PAW, (k, { top, foot }) =>
    slungProp(
      "firecrackers",
      stick(top, foot, { ink: INK, joints: 3 }) +
        firecrackers(k, {
          from: top,
          ink: INK,
          ...(small
            ? { rows: 3, step: 11, long: 13, wide: 7 }
            : { rows: 5, step: 7.2 }),
        }),
    ),
  );
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), string(view));
