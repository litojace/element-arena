/**
 * A Legendary pet's own piece (docs/pets/legendary.md): something worn
 * that no Common, Rare or Epic has, with a part that moves on its own (the
 * `accTop` ornament: pet-rig.ts TOP_BY_LEGEND). Each piece is drawn once
 * for any skin that names it (PetSkin.legend.piece), in that skin's
 * colours, in every view; one file a piece. Lines are drawn at the usual
 * widths: petLayers thins them with the rest.
 */
import type { PetLegendPiece } from "../../../../../packages/shared/src/pets";
import type { PetView } from "../pet-art";
import type { FormPaint, FormPieces } from "../mythic/kit";
import { blossomPin } from "./blossom-pin";
import { fortressTurret } from "./fortress-turret";
import { lureCrown } from "./lure-crown";
import { moonStaff } from "./moon-staff";
import { sunflowerCrown } from "./sunflower-crown";
import { wingedHelm, type HeadAnchor } from "./winged-helm";

export { BLOSSOM_PIN } from "./blossom-pin";
export { TURRET_POLE_TOP } from "./fortress-turret";
export { LURE_BAND } from "./lure-crown";
export { STAFF_TOP } from "./moon-staff";
export { SUNFLOWER } from "./sunflower-crown";

const PIECES: Record<
  PetLegendPiece,
  (p: FormPaint, view: PetView, head: HeadAnchor) => FormPieces
> = {
  "blossom-pin": (p, view) => blossomPin(p, view),
  "winged-helm": wingedHelm,
  "fortress-turret": (p, view) => fortressTurret(p, view),
  "moon-staff": (p, view) => moonStaff(p, view),
  "lure-crown": lureCrown,
  "sunflower-crown": (p, view) => sunflowerCrown(p, view),
};

/** A Legendary piece's parts in a view, on the layers they go on. */
export function legendPieces(
  piece: PetLegendPiece,
  p: FormPaint,
  view: PetView,
  head: HeadAnchor,
): FormPieces {
  return PIECES[piece](p, view, head);
}
