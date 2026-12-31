import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { holding } from "../../holding";
import { stickInPaw } from "../../nova-vanguard/kit/held";
import { sleevesPawOut } from "../../paw-out";
import type { Kit, TailoredCostume } from "../../types";
import { bootsOf } from "../kit/boots";
import { burner } from "./burner";
import { HIDE, INK, LINEN, PAW, SOOT } from "./cloth";
import { headscarf } from "./headscarf";
import { jerkin } from "./jerkin";

const { front, side } = ARM_POSES.cindrake;
/** Full shirt sleeves rolled to the elbow, out of the fire's way. */
const sleeves = sleevesPawOut(
  {
    fabric: LINEN,
    ink: INK,
    ease: [3, 5, 4.4],
    cuff: { fabric: LINEN, share: 0.24, line: LINEN.deep },
    crush: 0.9,
  },
  { front, side, long: 0.62 },
);
const held = stickInPaw(
  "burner",
  PAW,
  {
    down: {
      foot: [67.9, 160.3],
      top: [41.9, 102.3],
      at: [61.9, 146.3],
      wrist: [68.5, 133.9],
    },
    left: {
      foot: [76.9, 151.6],
      top: [26.7, 122],
      at: [65.6, 144],
      wrist: [70.8, 134],
    },
  },
  burner,
);

/**
 * Cindrake "Cinder Buccaneer": the balloon's stoker, who keeps the ship up with
 * a hand burner, in a scorched jerkin over rolled sleeves.
 */
export const CINDRAKE: TailoredCostume = {
  overTail: { hem: [157.2, 161.4], longer: 3, rides: 3 },
  bareWrists: true,
  ownCrest: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...bootsOf(dir, SOOT, HIDE),
      ...holding(sleeves(view), held(view)),
      body: { over: (k) => jerkin(k, dir) },
      // In front its flame rises out of the scarf, not over it. The hat layer
      // keeps still with the head while the flame flickers.
      [dir === "down" ? "hat" : "head"]: {
        over: (k: Kit) => headscarf(k, dir),
      },
    };
  },
};
