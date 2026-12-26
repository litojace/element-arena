import type { Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { leanOf, stood, type Stick } from "../../alma-mexicana/held";
import type { ClosedPaw } from "../../closed-paw";
import { holding } from "../../holding";
import { inPawOut, sleevesPawOut } from "../../paw-out";
import type { SleeveCut } from "../../sleeve";
import type { Kit, TailoredLayers, TailorView } from "../../types";

/**
 * What keeps the rain off, held up by its stick: an umbrella, a leaf, a
 * toadstool. The paw is by the belly; the stick leans out from it, so what is
 * on it stands beside the head and never before the face. In profile it leans
 * back over the shoulder, behind head and body.
 */
export type HeldUp = Record<RedesignView, Stick & { at: Pt; wrist: Pt }>;
export const OVERHEAD: HeldUp = {
  down: {
    foot: [63.4, 163],
    top: [17.4, 34],
    at: [58.6, 150.6],
    wrist: [62, 140],
  },
  left: { foot: [50, 157], top: [174, 42], at: [63, 147], wrist: [65, 139] },
  up: {
    foot: [136.6, 163],
    top: [182.6, 34],
    at: [141.4, 150.6],
    wrist: [138, 140],
  },
};
type Resting = Parameters<typeof sleevesPawOut>[1];

/** Both arms of a coat, the free paw closed on what it holds up. */
export const armsOverhead = (
  sleeve: SleeveCut,
  arms: Resting,
  { name, fur, claws }: { name: string } & Pick<ClosedPaw, "fur" | "claws">,
  drawn: (k: Kit, long: number, dir: RedesignView) => string,
  sticks: HeldUp = OVERHEAD,
) => {
  const sleeves = sleevesPawOut(sleeve, arms);
  return (view: TailorView): TailoredLayers => {
    // As its arm is drawn: turned over with it from behind.
    const dir = view.armsDir;
    const { at, wrist, ...stick } = sticks[dir];
    return holding(
      sleeves(view),
      inPawOut(view, { fur, claws, at, wrist, lean: leanOf(stick) }, (k) =>
        slungProp(
          name,
          stood(stick, (long) => drawn(k, long, dir)),
        ),
      ),
    );
  };
};
