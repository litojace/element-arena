import type { RedesignView } from "../../champion-redesign/registry";
import { heldUp } from "../free-paw";
import { closedOn, type ClosedPaw } from "./closed-paw";
import { endingAt, pairOfSleeves, type SleevedArm } from "./pair-of-sleeves";
import type { SleeveCut } from "./sleeve";
import type { Kit, TailoredLayers, TailorView } from "./types";

/**
 * The paw that does not strike, held out with something that must stay as it
 * is held: a bowl, a drum, a fan. In profile it is the far one; from behind it
 * is on the viewer's right.
 */
interface Arms {
  /** Resting, as ARM_POSES gives them; the sleeve ends `long` of the way down. */
  front: SleevedArm;
  side: SleevedArm;
  long: number;
  /** The one held out, on the viewer's right; and the far one in profile. */
  out: Record<"front" | "side", SleevedArm>;
}
/** A garment's sleeves with that arm held out. */
export const sleevesPawOut = (
  cut: SleeveCut,
  { front, side, long, out }: Arms,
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
  return (view: TailorView) => (view.dir === "up" ? away : facing)(view);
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
