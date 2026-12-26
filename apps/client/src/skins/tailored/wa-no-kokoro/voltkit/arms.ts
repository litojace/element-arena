import { group, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { HELD_OUT, inPawOut, sleevesPawOut } from "../../paw-out";
import { pelletDrum } from "../../props/pellet-drum";
import { bolt } from "../../props/storm-cloud";
import type { SleeveCut } from "../../sleeve";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { GILT, INK, PAW, STORM } from "./cloth";

/** Wide sleeves edged in gold, and a toy drum in the paw that does not strike. */
const SLEEVE: SleeveCut = {
  fabric: STORM,
  ink: INK,
  ease: [2.6, 4.2, 6.8],
  cuff: { fabric: STORM, share: 0.2, line: GILT.base },
  bow: 3.4,
  crush: 0.6,
};
const { front, side } = ARM_POSES.voltkit;
/** The arm with the drum comes further out than most, clear of the wide coat. */
const OUT = {
  ...HELD_OUT,
  front: {
    spine: [
      [112, 119.6, 6.2],
      [121.5, 124, 7.2],
      [129, 131, 6.8],
      [133, 137.5, 5.8],
    ],
    wrist: 1,
  },
} as const;
const sleeves = sleevesPawOut(SLEEVE, { front, side, long: 0.66, out: OUT });
interface Held {
  drum: Pt;
  foot: Pt;
  paw: Pt;
  wrist: Pt;
}
const HELD: Record<RedesignView, Held> = {
  down: {
    drum: [39.6, 117],
    foot: [66, 157.5],
    paw: [57.6, 144.6],
    wrist: [66, 131],
  },
  left: {
    drum: [43, 126.9],
    foot: [75.6, 150.5],
    paw: [64.6, 142.5],
    wrist: [72, 130.4],
  },
  up: {
    drum: [160.4, 117],
    foot: [134, 157.5],
    paw: [142.4, 144.6],
    wrist: [134, 131],
  },
};
const painted = (k: Kit) =>
  line(
    "M-8.4 3Q-10 -1.6 -5.6 -2.6Q-4.6 -7 0 -6.4M8.4 3Q9.6 -1 6 -2",
    "#5d6fc4",
    1.6,
  ) + group(bolt(k, "skinbolt", GILT), "scale(.72)");
const drum = (view: TailorView): TailoredLayers => {
  const { drum: at, foot, paw, wrist } = HELD[view.dir],
    lean = (Math.atan2(at[0] - foot[0], foot[1] - at[1]) * 180) / Math.PI;
  return inPawOut(view, { fur: PAW, at: paw, lean, wrist }, (k) =>
    slungProp(
      "drum",
      pelletDrum(k, { at, foot, r: 14.6, ink: INK, painted: painted(k) }),
    ),
  );
};
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), drum(view));
