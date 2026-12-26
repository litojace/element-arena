import type { RedesignView } from "../../champion-redesign/registry";
import { heldUp } from "../free-paw";
import { closedOn, type ClosedPaw } from "./closed-paw";
import { endingAt, pairOfSleeves, type SleevedArm } from "./pair-of-sleeves";
import type { SleeveCut } from "./sleeve";
import type { Kit, TailoredLayers, TailorView } from "./types";

/**
 * The paw that does not strike, held out with something that must stay as it
 * is held: a bowl, a drum, a fan. In profile it is the far one; from behind it
 * is on the viewer's right. Both work in the view the arms are drawn in
 * (TailorView.armsDir), which `inPawOut` has to be given.
 */
interface Arms {
  /** Resting, as ARM_POSES gives them; the sleeve ends `long` of the way down. */
  front: SleevedArm;
  side: SleevedArm;
  long: number;
  /** The one held out, on the viewer's right; and the far one in profile. */
  out: Record<"front" | "side", SleevedArm>;
}
type ArmsOut = Omit<Arms, "out"> & Partial<Pick<Arms, "out">>;
/** The usual arm held out: bent at the elbow, the forearm down to the paw. */
export const HELD_OUT: Arms["out"] = {
  front: {
    spine: [
      [112, 119.6, 6.2],
      [123, 122.4, 7.2],
      [132, 130, 6.8],
      [138, 140, 5.8],
    ],
    wrist: 1,
  },
  side: {
    spine: [
      [88, 120, 6.2],
      [79, 124, 6.8],
      [70, 131, 6.6],
      [65, 140, 5.4],
    ],
    wrist: 1,
  },
};
/** A garment's sleeves with that arm held out. */
export const sleevesPawOut = (
  cut: SleeveCut,
  { front, side, long, out = HELD_OUT }: ArmsOut,
) => {
  const resting = endingAt(front, long),
    near = endingAt(side, long);
  const facing = pairOfSleeves(cut, {
      front: resting,
      left: out.front,
      near,
      far: out.side,
    }),
    away = pairOfSleeves(cut, { front: out.front, left: resting, near });
  return (view: TailorView) => {
    const dir = view.armsDir;
    return (dir === "up" ? away : facing)({ ...view, dir });
  };
};
/** What that paw is closed on: it stays low in a strike, so nothing tips over. */
export const inPawOut = (
  dir: RedesignView,
  paw: ClosedPaw,
  held: (k: Kit) => string,
): TailoredLayers => {
  const arm = closedOn(paw, (k) => heldUp(held(k)));
  return dir === "up" ? { armR: arm } : { armL: arm };
};
