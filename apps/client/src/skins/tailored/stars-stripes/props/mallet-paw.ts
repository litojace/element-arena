import { group, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Fur } from "../../../../champion-redesign/plush/soft";
import { leanOf, type Stick } from "../../alma-mexicana/held";
import { closedOn } from "../../closed-paw";
import type { Kit, TailoredLayer, TailorView } from "../../types";

/** Where Astrabun's mallet is, for a stick in its stead, and its fist on it. */
export const MALLET: Record<RedesignView, Stick> = {
  down: { foot: [130, 169], top: [172, 88] },
  left: { foot: [111, 152], top: [33, 122] },
  // Its arm is mirrored from behind (REAR_ARMS_MIRRORED).
  up: { foot: [130, 169], top: [172, 88] },
};
/** At rest the stick is held this much higher than the mallet hung. */
const LIFT: Record<RedesignView, Pt> = {
  down: [-0.7, -3.7],
  left: [0, 0],
  up: [-0.7, -3.7],
};
const GRIP: Record<RedesignView, { at: Pt; wrist: Pt }> = {
  down: { at: [138.7, 147.3], wrist: [135.1, 137.6] },
  left: { at: [99.6, 147.6], wrist: [105, 137] },
  up: { at: [138.7, 147.3], wrist: [135.1, 137.6] },
};
/** The mitt closed on it at rest, under the cuff; a raised arm swings it. */
export const inMalletPaw = (
  { dir, arms }: TailorView,
  sleeve: TailoredLayer | undefined,
  fur: Pick<Fur, "lit" | "mid" | "deep" | "ink">,
  drawn: (dir: RedesignView, k: Kit) => string,
): TailoredLayer => {
  if (arms === "raised") return { ...sleeve, under: (k) => drawn(dir, k) };
  const paw = closedOn(
    { dir, arm: "armR" },
    { fur, ...GRIP[dir], lean: leanOf(MALLET[dir]) },
    (k) => group(drawn(dir, k), `translate(${LIFT[dir].join(" ")})`),
  );
  return {
    ...paw,
    under: (k) => paw.under!(k) + (paw.over?.(k) ?? ""),
    over: sleeve?.over,
  };
};
