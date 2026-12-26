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
import { dragonWings } from "./dragon-wings";
import { flameCrest } from "./flame-crest";
import { lureCrown } from "./lure-crown";
import { mossCrown } from "./moss-crown";
import { moonStaff } from "./moon-staff";
import { sunflowerCrown } from "./sunflower-crown";
import { wingedHelm, type HeadAnchor } from "./winged-helm";

import { SHELL_CROWN } from "../pet-bodies";
import { BLOSSOM_PIN } from "./blossom-pin";
import { STAFF_TOP } from "./moon-staff";
import { MOSS } from "./moss-crown";
import { WING_ROOT } from "./dragon-wings";
import { SUNFLOWER } from "./sunflower-crown";
export { BLOSSOM_PIN } from "./blossom-pin";
export { TURRET_POLE_TOP } from "./fortress-turret";
export { LURE_BAND } from "./lure-crown";
export { STAFF_TOP } from "./moon-staff";
export { MOSS } from "./moss-crown";
export { WING_ROOT } from "./dragon-wings";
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
  "moss-crown": (p, view) => mossCrown(p, view),
  "flame-crest": flameCrest,
  "dragon-wings": (p, view) => dragonWings(p, view),
};

/** A box (drawing units). */
export interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}
/**
 * Where a piece's moving part stands out round the pet in a view (drawing
 * units), for what drifts round it to keep clear of (pet-art.ts
 * petParticleSpots): none for a piece hidden in that view.
 */
export function legendBox(
  piece: PetLegendPiece,
  view: PetView,
  h: HeadAnchor,
): Box | null {
  const crown = SHELL_CROWN[view];
  switch (piece) {
    case "moon-staff": {
      const top = crown.y - STAFF_TOP;
      return { x0: crown.x - 13, x1: crown.x + 13, y0: top - 24, y1: crown.y };
    }
    case "fortress-turret":
      return {
        x0: crown.x - 9,
        x1: crown.x + 16,
        y0: crown.y - 31,
        y1: crown.y,
      };
    case "winged-helm":
      return { x0: h.x - 8, x1: h.x + 16, y0: h.y - 28, y1: h.y };
    case "sunflower-crown": {
      const [x, y] = SUNFLOWER[view];
      return { x0: x - 18, x1: x + 18, y0: y - 18, y1: y + 18 };
    }
    case "lure-crown":
      return view === "back" || view === "back3q"
        ? null
        : { x0: h.x - 15, x1: h.x + 15, y0: h.y - 21, y1: h.y + 5 };
    case "moss-crown": {
      const [x, y] = MOSS[view];
      return { x0: x - 19, x1: x + 20, y0: y - 19, y1: y + 5 };
    }
    case "flame-crest":
      return { x0: h.x - 14, x1: h.x + 14, y0: h.y - 28, y1: h.y + 7 };
    case "dragon-wings": {
      const [x, y] = WING_ROOT[view];
      return { x0: x - 38, x1: x + 38, y0: y - 27, y1: y + 4 };
    }
    case "blossom-pin": {
      const { x, y, out } = BLOSSOM_PIN[view];
      const near = out > 0 ? x - 10 : x - 16,
        far = out > 0 ? x + 16 : x + 10;
      return { x0: near, x1: far, y0: y - 12, y1: y + 30 };
    }
  }
}

/** A Legendary piece's parts in a view, on the layers they go on. */
export function legendPieces(
  piece: PetLegendPiece,
  p: FormPaint,
  view: PetView,
  head: HeadAnchor,
): FormPieces {
  return PIECES[piece](p, view, head);
}
