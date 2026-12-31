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
}
const HELD: Record<RedesignView, Held> = {
  down: {
    foot: [67.5, 157.9],
    up: [72.5, 78.9],
    paw: [68.5, 145.9],
    lean: 4,
    wrist: [68.5, 134.9],
  },
  left: {
    foot: [61.8, 150],
    up: [117.8, 84],
    paw: [68.8, 143],
    lean: 38,
    wrist: [70.8, 134],
  },
  up: {
    foot: [132.5, 157.9],
    up: [127.5, 78.9],
    paw: [131.5, 145.9],
    lean: -4,
    wrist: [131.5, 134.9],
  },
};
const handle = (view: TailorView): TailoredLayers => {
  const { foot, up, paw, lean, wrist } = HELD[view.dir];
  return inPawOut(view, { ...PAW, at: paw, lean, wrist }, () =>
    slungProp("wagasa-handle", shaft(foot, up, INK)),
  );
};
export const arms = (view: TailorView): TailoredLayers =>
  holding(sleeves(view), handle(view));
