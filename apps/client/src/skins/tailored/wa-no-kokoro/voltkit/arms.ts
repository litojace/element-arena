import { group, line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { inPawOut, sleevesPawOut } from "../../paw-out";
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
const sleeves = sleevesPawOut(SLEEVE, { front, side, long: 0.66 });
interface Held {
  drum: Pt;
  foot: Pt;
  paw: Pt;
  wrist: Pt;
}
const HELD: Record<RedesignView, Held> = {
  down: {
    drum: [45.6, 118.8],
    foot: [66.6, 155.8],
    paw: [61, 145.8],
    wrist: [67.5, 134.9],
  },
  left: {
    drum: [49.4, 125.3],
    foot: [66.4, 158.3],
    paw: [61, 147.3],
    wrist: [69.8, 135],
  },
  up: {
    drum: [154.4, 118.8],
    foot: [133.4, 155.8],
    paw: [139, 145.8],
    wrist: [132.5, 134.9],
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
