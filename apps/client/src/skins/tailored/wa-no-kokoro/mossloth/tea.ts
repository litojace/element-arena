import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import type { SleevedArm } from "../../pair-of-sleeves";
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
      [123, 122, 7.6],
      [133, 129, 7.2],
      [139, 139, 6],
    ],
    wrist: 1,
  },
  side: {
    spine: [
      [88, 119, 6.4],
      [79, 122, 7],
      [70, 128, 6.8],
      [65, 137, 5.6],
    ],
    wrist: 1,
  },
};
const sleeves = sleevesPawOut(SLEEVE, { front, side, long: 0.76, out: OUT });

interface Held {
  whisk: { foot: Pt; tip: Pt };
}
const HELD: Record<RedesignView, Held> = {
  down: {
    whisk: { foot: [137, 171], tip: [161, 133] },
  },
  left: {
    whisk: { foot: [101, 170], tip: [66, 133] },
  },
  up: {
    whisk: { foot: [63, 171], tip: [39, 133] },
  },
};
/** The bowl stands on the open palm of the other. */
const OFFERED: Record<"down" | "left", OnPalm> = {
  down: { palm: [48, 154], wrist: [59.6, 138] },
  left: { palm: [47, 155], wrist: [62, 137] },
};
/** From the middle of the bowl's mouth down to its foot. */
const BOWL_TALL = 13.4;
const inPaws = (view: TailorView): TailoredLayers => {
  const { dir } = view,
    { whisk } = HELD[dir];
  const stirs = {
    under: (k: Parameters<typeof teaWhisk>[0]) =>
      slungProp("whisk", teaWhisk(k, whisk.foot, whisk.tip)),
  };
  const offers = onOpenPalm(
    view,
    OFFERED,
    { ...PAW, size: 0.95 },
    (k, [x, y]) => slungProp("bowl", teaBowl(k, [x, y - BOWL_TALL])),
  );
  return { ...offers, ...(dir === "up" ? { armL: stirs } : { armR: stirs }) };
};
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), inPaws(view));
