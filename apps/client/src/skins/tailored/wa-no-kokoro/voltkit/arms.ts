import { group, line, type Pt } from "../../../../champion-redesign/kit";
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
const LONG = 0.66;
const { front, side } = ARM_POSES.voltkit;
const HOLDS: Record<"front" | "side", SleevedArm> = {
  front: {
    spine: [
      [112, 119.6, 6.4],
      [123, 122.4, 7.4],
      [132, 130, 7],
      [138, 140, 6],
    ],
    wrist: 1,
  },
  side: {
    spine: [
      [88, 120, 6.4],
      [79, 124, 7],
      [70, 131, 6.8],
      [65, 140, 5.6],
    ],
    wrist: 1,
  },
};
const facing = pairOfSleeves(SLEEVE, {
    front: endingAt(front, LONG),
    left: HOLDS.front,
    near: endingAt(side, LONG),
    far: HOLDS.side,
  }),
  /** From behind, the drum is on the viewer's right. */
  away = pairOfSleeves(SLEEVE, {
    front: HOLDS.front,
    left: endingAt(front, LONG),
    near: endingAt(side, LONG),
  });
interface Held {
  drum: Pt;
  foot: Pt;
  paw: Pt;
  wrist: Pt;
  back: 1 | -1;
}
const HELD: Record<RedesignView, Held> = {
  down: {
    drum: [39, 124],
    foot: [60, 161],
    paw: [54.4, 151],
    wrist: [61, 140],
    back: 1,
  },
  left: {
    drum: [43, 131],
    foot: [60, 164],
    paw: [54.6, 153],
    wrist: [64, 140],
    back: 1,
  },
  up: {
    drum: [161, 124],
    foot: [140, 161],
    paw: [145.6, 151],
    wrist: [139, 140],
    back: -1,
  },
};
const painted = (k: Kit) =>
  line(
    "M-8.4 3Q-10 -1.6 -5.6 -2.6Q-4.6 -7 0 -6.4M8.4 3Q9.6 -1 6 -2",
    "#5d6fc4",
    1.6,
  ) + group(bolt(k, "skinbolt", GILT), "scale(.72)");
const drum = (dir: RedesignView): TailoredLayers => {
  const { drum: at, foot, paw, wrist, back } = HELD[dir],
    lean = (Math.atan2(at[0] - foot[0], foot[1] - at[1]) * 180) / Math.PI;
  const held = closedOn(
    { fur: PAW, at: paw, lean, back, wrist, size: 0.9 },
    (k) =>
      heldUp(
        slungProp(
          "drum",
          pelletDrum(k, { at, foot, r: 14.6, ink: INK, painted: painted(k) }),
        ),
      ),
  );
  return dir === "up" ? { armR: held } : { armL: held };
};
export const arms = (view: TailorView): TailoredLayers =>
  holding((view.dir === "up" ? away : facing)(view), drum(view.dir));
