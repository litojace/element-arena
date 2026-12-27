import { carriedLayer } from "../../../../art/creature-part-order";
import { group } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { onOpenPalm, type OnPalm } from "../../open-palm";
import { sleevesPawOut } from "../../paw-out";
import type { Kit, TailoredCostume, TailorView } from "../../types";
import { striped } from "../kit/striped-sleeve";
import { FLANNEL, INK, PAW, RED, STRIPE } from "./cloth";
import { cocoa } from "./cocoa";
import { hammock } from "./hammock";
import { nightcap } from "./nightcap";
import { nightshirt } from "./nightshirt";

const { front, side } = ARM_POSES.mossloth;
const sleeves = sleevesPawOut(
  {
    fabric: FLANNEL,
    ink: INK,
    ease: [2.8, 4, 5.4],
    cuff: { fabric: FLANNEL, share: 0.14, line: RED.base },
    crush: 0.4,
    worn: striped(STRIPE, [4, 7, 10], 2.6),
  },
  { front, side, long: 0.68 },
);
const PALM: Record<"down" | "left", OnPalm> = {
  down: { palm: [59.4, 145.6], wrist: [68.5, 132.9] },
  left: { palm: [59.5, 147.1], wrist: [70.8, 133] },
};
const held = (view: TailorView) =>
  onOpenPalm(view, PALM, { fur: PAW.fur }, (k, [x, y]) =>
    slungProp("cocoa", group(cocoa(k), `translate(${x} ${y - 0.6})`)),
  );

/**
 * Mossloth "Hammock Pirate": it has the night watch, in its nightshirt, with
 * cocoa, and its hammock with it in case nothing happens.
 */
export const MOSSLOTH: TailoredCostume = {
  dress: (view) => {
    const { dir } = view,
      rolled = (k: Kit) => hammock(k, dir);
    return {
      ...holding(sleeves(view), held(view)),
      body: {
        over: (k) => nightshirt(k, dir) + (dir === "left" ? rolled(k) : ""),
      },
      ...(dir === "down" && { [carriedLayer("mossloth")]: { over: rolled } }),
      ...(dir === "up" && { wings: { over: rolled } }),
      head: { over: (k) => nightcap(k, dir) },
      flame: { keep: "" },
    };
  },
};
