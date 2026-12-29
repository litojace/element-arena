import { group } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { onOpenPalm, type OnPalm } from "../../open-palm";
import { sleevesPawOut } from "../../paw-out";
import type { TailoredCostume, TailorView } from "../../types";
import { bootsOf } from "../kit/boots";
import { GOLD } from "../kit/gold";
import { CREAM, INK, LEATHER, LINING, NAVY, PAW } from "./cloth";
import { corsairCoat } from "./coat";
import { compass } from "./compass";
import { tricorne } from "./tricorne";

const { front, side } = ARM_POSES.voltkit;
/** Deep cuffs, turned back over the sleeve. */
const sleeves = sleevesPawOut(
  {
    fabric: NAVY,
    ink: INK,
    ease: [2.6, 3.4, 5.4],
    cuff: { fabric: LINING, share: 0.36, line: GOLD.mid },
  },
  { front, side, long: 0.66 },
);
const PALM: Record<"down" | "left", OnPalm> = {
  down: { palm: [58.9, 146.1], wrist: [68.5, 133.9] },
  left: { palm: [63.5, 142.6], wrist: [69.8, 134] },
};
const reading = (view: TailorView) =>
  onOpenPalm(view, PALM, PAW, (k, [x, y]) =>
    slungProp(
      "storm-compass",
      group(compass(k, view.dir), `translate(${x} ${y})`),
    ),
  );

/**
 * Voltkit "Storm Corsair": the crew's weather pilot, who steers for the
 * lightning, by a compass whose needle is a bolt.
 */
export const VOLTKIT: TailoredCostume = {
  overTail: { hem: [163, 169], level: true },
  dress: (view) => {
    const { dir } = view;
    return {
      ...bootsOf(dir, CREAM, LEATHER),
      ...holding(sleeves(view), reading(view)),
      body: { over: (k) => corsairCoat(k, dir) },
      head: { over: (k) => tricorne(k, dir) },
      flame: { keep: "" },
    };
  },
};
