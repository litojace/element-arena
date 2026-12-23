import type { Kit } from "./modern-designs";
import { measure, type Place } from "./goldmend-piece-kit";
import { featherFlap, featherRing, wingArm } from "./goldmend-pieces-limbs";

/**
 * New Goldmend pieces in place of a limb that is a wing (goldmend-concepts.ts:
 * Halcyra's wing-arms and Glacelle's feathered flaps, which the owner kept;
 * Auralynx's ring until its own concept), drawn where the old part sat in
 * that view (the box of the part's main shape, its first path).
 */
export type GoldmendPiece = "wing-arm" | "feather-flap" | "feather-ring";

const DRAW: Record<GoldmendPiece, (p: Place) => string> = {
  "wing-arm": wingArm,
  "feather-flap": featherFlap,
  "feather-ring": featherRing,
};

/**
 * The Goldmend pieces that replace a layer's own part at a stage, drawn
 * where the part sat in this view (`k` the view's kit, `id` a prefix unique
 * to this drawing, for the pieces' clips). Empty when the layer is.
 */
export function goldmendPieces(
  kinds: readonly GoldmendPiece[],
  layer: string,
  k: Kit,
  id: string,
  stage: number,
): string {
  const box = measure(layer, k.id);
  if (!box) return "";
  const grown = stage >= 3;
  return kinds
    .map(
      (kind) =>
        `<g data-goldmend-piece="${kind}">${DRAW[kind]({ box, k, id: `${id}-${kind}`, grown })}</g>`,
    )
    .join("");
}
