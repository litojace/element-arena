import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { closedOn } from "../../closed-paw";
import { holding } from "../../holding";
import {
  endingAt,
  pairOfSleeves,
  type SleevedArm,
} from "../../pair-of-sleeves";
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
const LONG = 0.76;
const { front, side } = ARM_POSES.mossloth;
const WHISKS = endingAt(front, LONG);
const HOLDS: Record<"front" | "side", SleevedArm> = {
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
const facing = pairOfSleeves(SLEEVE, {
    front: WHISKS,
    left: HOLDS.front,
    near: endingAt(side, LONG),
    far: HOLDS.side,
  }),
  /** From behind, the bowl is on the viewer's right. */
  away = pairOfSleeves(SLEEVE, {
    front: HOLDS.front,
    left: WHISKS,
    near: endingAt(side, LONG),
  });

interface Held {
  whisk: { foot: Pt; tip: Pt };
  /** The middle of the bowl's mouth. */
  bowl: Pt;
  /** Where the paw closes on its side, and the wrist under the cuff. */
  paw: Pt;
  wrist: Pt;
  /** The side its knuckles are on: 1 the viewer's right. */
  back: 1 | -1;
}
const HELD: Record<RedesignView, Held> = {
  down: {
    whisk: { foot: [137, 171], tip: [161, 133] },
    bowl: [47, 142],
    paw: [55.6, 148],
    wrist: [60.6, 138],
    back: 1,
  },
  left: {
    whisk: { foot: [101, 170], tip: [66, 133] },
    bowl: [46, 143],
    paw: [54.6, 149],
    wrist: [64, 137],
    back: 1,
  },
  up: {
    whisk: { foot: [63, 171], tip: [39, 133] },
    bowl: [153, 142],
    paw: [144.4, 148],
    wrist: [139.4, 138],
    back: -1,
  },
};
const inPaws = (dir: RedesignView): TailoredLayers => {
  const { whisk, bowl, paw, wrist, back } = HELD[dir];
  const stirs = {
    under: (k: Parameters<typeof teaWhisk>[0]) =>
      slungProp("whisk", teaWhisk(k, whisk.foot, whisk.tip)),
  };
  // The bowl stays level in a strike.
  const offers = closedOn(
    { ...PAW, at: paw, lean: -8 * back, back, wrist, size: 0.9 },
    (k) => heldUp(slungProp("bowl", teaBowl(k, bowl))),
  );
  return dir === "up"
    ? { armL: stirs, armR: offers }
    : { armR: stirs, armL: offers };
};
export const arms = (view: TailorView): TailoredLayers =>
  holding((view.dir === "up" ? away : facing)(view), inPaws(view.dir));
