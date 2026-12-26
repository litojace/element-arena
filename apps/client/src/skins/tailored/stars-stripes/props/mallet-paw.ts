import type { Pt } from "../../../../champion-redesign/kit";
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
const GRIP: Record<RedesignView, { at: Pt; wrist: Pt }> = {
  down: { at: [139.4, 151], wrist: [135.6, 141] },
  left: { at: [99.6, 147.6], wrist: [105, 137] },
  up: { at: [139.4, 151], wrist: [135.6, 141] },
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
    { fur, ...GRIP[dir], lean: leanOf(MALLET[dir]), size: 1.1 },
    (k) => drawn(dir, k),
  );
  return {
    ...paw,
    under: (k) => paw.under!(k) + (paw.over?.(k) ?? ""),
    over: sleeve?.over,
  };
};
