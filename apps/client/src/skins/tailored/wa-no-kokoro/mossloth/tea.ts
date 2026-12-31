import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import type { SleevedArm } from "../../pair-of-sleeves";
import { closedOn, gripOn, type HandOf } from "../../closed-paw";
import { onOpenPalm, type OnPalm } from "../../open-palm";
import { sleevesPawOut } from "../../paw-out";
import { teaBowl, teaWhisk } from "../../props/tea-things";
import type { SleeveCut } from "../../sleeve";
import type { TailoredLayers, TailorView } from "../../types";
import { CREAM, INK, MOSS, PAW } from "./cloth";

/**
 * His sleeves, wide as a haori's are, the kimono's a finger past them; the
 * whisk in the paw that strikes, and the bowl in the other, held level.
 */
const SLEEVE: SleeveCut = {
  fabric: MOSS,
  ink: INK,
  ease: [2.6, 4.4, 8],
  cuff: { fabric: CREAM, share: 0.15, line: MOSS.light },
  bow: 3.4,
  crush: 0.6,
};
const { front, side } = ARM_POSES.mossloth;
export const OUT: Record<"front" | "side", SleevedArm> = {
  front: {
    spine: [
      [112, 119.6, 6.4],
      [120.2, 121.4, 7.6],
      [127.8, 126.7, 7.2],
      [132.2, 134.2, 6],
    ],
    wrist: 1,
  },
  side: {
    spine: [
      [88, 119, 6.4],
      [81.2, 121.2, 7],
      [74.5, 125.8, 6.8],
      [70.8, 132.5, 5.6],
    ],
    wrist: 1,
  },
};
const sleeves = sleevesPawOut(SLEEVE, {
  front,
  side,
  long: 0.54,
  longNear: 0.61,
  out: OUT,
});

interface Held {
  whisk: { foot: Pt; tip: Pt; wrist: Pt };
}
const HELD: Record<RedesignView, Held> = {
  down: {
    whisk: { foot: [132.2, 154.8], tip: [156.2, 116.8], wrist: [133.1, 133.4] },
  },
  left: {
    whisk: { foot: [105.4, 160.4], tip: [70.4, 123.4], wrist: [101.8, 141] },
  },
  up: {
    whisk: { foot: [67.8, 154.8], tip: [43.8, 116.8], wrist: [66.9, 133.4] },
  },
};
/** The bowl stands on the open palm of the other. */
const OFFERED: Record<"down" | "left", OnPalm> = {
  down: { palm: [58.7, 144.6], wrist: [66.3, 133.2] },
  left: { palm: [58.6, 144.7], wrist: [67.8, 132.5] },
};
/** From the middle of the bowl's mouth down to its foot. */
const BOWL_TALL = 13.4;
/** Low on its bamboo handle, clear of the tines. */
const WHISK_GRIP = 0.2;
const inPaws = (view: TailorView): TailoredLayers => {
  const { dir } = view,
    { whisk } = HELD[dir];
  const { foot, tip, wrist } = whisk;
  const stirs = (arm: HandOf["arm"]) =>
    closedOn(
      { dir, arm },
      { ...PAW, ...gripOn(foot, tip, WHISK_GRIP), wrist },
      (k) => slungProp("whisk", teaWhisk(k, foot, tip)),
    );
  const offers = onOpenPalm(view, OFFERED, PAW, (k, [x, y]) =>
    slungProp("bowl", teaBowl(k, [x, y - BOWL_TALL])),
  );
  return {
    ...offers,
    ...(dir === "up" ? { armL: stirs("armL") } : { armR: stirs("armR") }),
  };
};
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), inPaws(view));
