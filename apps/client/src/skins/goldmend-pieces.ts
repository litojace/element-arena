import type { Kit } from "./modern-designs";
import { measure, type Place } from "./goldmend-piece-kit";
import {
  fanTail,
  featherShell,
  foldedPlate,
  garden,
  plumage,
} from "./goldmend-pieces-backs";
import { featherFlap, featherRing, wingArm } from "./goldmend-pieces-limbs";

/**
 * New Goldmend pieces that take the place of a champion's own part (owner,
 * 14 Dec: "Chữ m ko thay đổi hẳn bộ phận của tướng à?"): each is designed
 * for the set, with its own shape, never the old outline repainted. A shell
 * or a tail is placed where the old part sat in that view (the box of the
 * part's main shape, its first path); a mantle over the back by the torso
 * (the kit's cut box). Everything is drawn in the canvas's own units.
 *
 * Feathers that lie over each other are drawn as tiers of scallops cut to
 * the piece's outline: at battle size they read as plumage, where many
 * small feathers read as a mesh (first draft of pass 1b).
 */
export type GoldmendPiece =
  | "feather-shell"
  | "folded-plate"
  | "plumage"
  | "fan-tail"
  | "garden"
  | "wing-arm"
  | "feather-flap"
  | "feather-ring";

const DRAW: Record<GoldmendPiece, (p: Place) => string> = {
  "feather-shell": featherShell,
  "folded-plate": foldedPlate,
  plumage,
  "fan-tail": fanTail,
  garden,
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
  const box = measure(layer);
  if (!box) return "";
  const grown = stage >= 3;
  return kinds
    .map(
      (kind) =>
        `<g data-goldmend-piece="${kind}">${DRAW[kind]({ box, k, id: `${id}-${kind}`, grown })}</g>`,
    )
    .join("");
}
