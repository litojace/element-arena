import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { group } from "../../../../champion-redesign/kit";
import { holding } from "../../holding";
import { onOpenPalm, type OnPalm } from "../../open-palm";
import { sleevesPawOut } from "../../paw-out";
import { trousersOf } from "../../trousers";
import type { TailoredCostume, TailorView } from "../../types";
import { carriedBag, parcel, TOOL_APRON } from "./bag";
import { AMBER, INK, NAVY, PAW, SHELL } from "./cloth";
import { helmet } from "./helmet";
import { jacket } from "./jacket";

const { front, side } = ARM_POSES.voltkit;
const sleeves = sleevesPawOut(
  {
    fabric: NAVY,
    ink: INK,
    ease: [2.6, 3.4, 3.4],
    cuff: { fabric: SHELL, share: 0.2, line: AMBER.base },
  },
  { front, side, long: 0.66 },
);
const PALM: Record<"down" | "left", OnPalm> = {
  down: { palm: [59.4, 146.5], wrist: [68.5, 133.9] },
  left: { palm: [63.7, 142.8], wrist: [69.8, 134] },
};
const delivery = (view: TailorView) =>
  onOpenPalm(view, PALM, PAW, (k, [x, y]) =>
    slungProp("parcel", group(parcel(k), `translate(${x} ${y})`)),
  );

/**
 * Voltkit "Pulse Courier": the crew's rider, who brings anything anywhere. A
 * cropped jacket with its heartbeat across the chest, the bag on its back and
 * the next delivery on its palm.
 */
export const VOLTKIT: TailoredCostume = {
  overTail: TOOL_APRON,
  dress: (view) => {
    const { dir } = view;
    return {
      ...trousersOf(dir, SHELL),
      ...holding(sleeves(view), delivery(view)),
      body: {
        ...(dir === "left" && { under: (k) => carriedBag(k, dir) }),
        over: (k) => jacket(k, dir) + (dir === "up" ? carriedBag(k, dir) : ""),
      },
      head: { over: (k) => helmet(k, dir) },
      flame: { keep: "" },
    };
  },
};
