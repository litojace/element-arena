import type { Pt } from "../../../../champion-redesign/kit";
import { ARM_POSES } from "../../../../champion-redesign/plush/arm-poses";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { holding } from "../../holding";
import { inPawOut, sleevesPawOut } from "../../paw-out";
import { shaft, wagasa, type Wagasa } from "../../props/wagasa";
import type { SleeveCut } from "../../sleeve";
import type { Piece, TailoredLayers, TailorView } from "../../types";
import { INK, PAW, PETAL, RED } from "./cloth";

/**
 * The red umbrella, open over the shoulder: its handle goes from the paw up
 * past the shoulder, its roof stands behind the head. Seen from behind it is
 * the nearest thing of all.
 */
const SLEEVE: SleeveCut = {
  fabric: PETAL,
  ink: INK,
  ease: [2.6, 4.6, 8],
  cuff: { fabric: RED, share: 0.1, line: RED.light },
  bow: 4,
  crush: 0.5,
};
const { front, side } = ARM_POSES.pangrove;
const sleeves = sleevesPawOut(SLEEVE, { front, side, long: 0.66 });

const LOOK = { radius: 53, ink: INK, paper: RED, ring: "#fff4ea" };
const ROOF: Record<RedesignView, Wagasa> = {
  down: { ...LOOK, at: [55, 62], turn: -14, toward: -52 },
  left: { ...LOOK, at: [142, 52], turn: 40, toward: 26 },
  up: { ...LOOK, at: [145, 62], turn: 14, toward: 52 },
};
export const roof =
  (dir: RedesignView): Piece =>
  () =>
    slungProp("wagasa", wagasa(ROOF[dir]));
interface Held {
  /** The end of the handle, and how far up it can be seen. */
  foot: Pt;
  up: Pt;
  paw: Pt;
  lean: number;
  wrist: Pt;
  back: 1 | -1;
}
const HELD: Record<RedesignView, Held> = {
  down: {
    foot: [61, 163],
    up: [66, 84],
    paw: [62, 151],
    lean: 4,
    wrist: [62, 140],
    back: 1,
  },
  left: {
    foot: [56, 155],
    up: [112, 89],
    paw: [63, 148],
    lean: 38,
    wrist: [65, 139],
    back: 1,
  },
  up: {
    foot: [139, 163],
    up: [134, 84],
    paw: [138, 151],
    lean: -4,
    wrist: [138, 140],
    back: -1,
  },
};
const handle = (dir: RedesignView): TailoredLayers => {
  const { foot, up, paw, lean, wrist, back } = HELD[dir];
  return inPawOut(dir, { ...PAW, at: paw, lean, back, wrist, size: 0.95 }, () =>
    slungProp("wagasa-handle", shaft(foot, up, INK)),
  );
};
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), handle(view.dir));
