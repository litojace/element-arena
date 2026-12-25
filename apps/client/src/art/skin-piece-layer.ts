import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import { SPINNING_WINGS } from "../creature-profile";
import { isOnTheWing } from "../skins/carry-strap";
import { hasDrape } from "../skins/drape";
import { UNDER } from "../skins/rare-fashion";
import { carriedLayer } from "./creature-part-order";

/**
 * Champions whose head-top piece animates on its own in the rig. A skin's
 * pieces on that layer go on the "hat" layer instead, which follows the head
 * rigidly, so only the crest itself flickers, sways or rocks.
 */
export const ANIMATED_CRESTS = new Set<CharacterId>([
  "cindrake",
  "terradon",
  "sunbara",
]);
/**
 * Champions whose own "wings" layer is not a back layer, so a skin's back
 * pieces (a cape, a pack, a fan of swords) go on "backpiece", still and
 * behind the body from the front and the side: a ring that spins
 * (SPINNING_WINGS), or Mystowl's folded near wing, which its profile draws
 * over the body (creature-profile.ts), so a pack on it showed over the chest.
 */
export const BACK_PIECE_LAYER = new Set<CharacterId>([
  ...SPINNING_WINGS,
  "mystowl",
]);
/** The layer a skin's piece drawn for `own` goes on, for this champion. */
export function skinPieceLayer(
  id: CharacterId,
  own: CreaturePart,
  svg = "",
  dir?: Facing,
): CreaturePart {
  // Behind the torso in front is behind the arms too, but for a hem.
  if (own === "body" && dir === "down" && svg.startsWith(UNDER))
    return hasDrape(svg) ? own : carriedLayer(id);
  // Headwear rides the head, not an animated crest; a piece that is the
  // crest itself (a flame a design redraws) is marked data-crest.
  if (own === "flame" && ANIMATED_CRESTS.has(id) && !svg.includes("data-crest"))
    return "hat";
  if (own === "wings" && BACK_PIECE_LAYER.has(id))
    return isOnTheWing(svg) ? own : "backpiece";
  return own;
}
