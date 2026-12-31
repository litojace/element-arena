import type { PetSkin } from "../../../../packages/shared/src/pets";
import type { PetView } from "./pet-art";
import { mythicSprites, type MythicSprite } from "./mythic-fx";
import { drawWithMythic, type PetStand } from "./mythic-fx-canvas";
import { PET_STILL_BOX } from "./pet-paint";

/**
 * A pet as one still picture (Reduce motion, Low graphics), with a
 * Mythical's aura and head sprites round it held at one moment: what a
 * player owns never disappears, it only stops moving (owner, 22 Dec 2026).
 */

/**
 * The moment held (s of the sprites' clock): every Mythical's show then,
 * from the front and the side, none half faded in
 * (`tests/unit/mythic-still.test.ts`).
 */
export const MYTHIC_STILL_S = 10.7;

/** A Mythical's sprites at that moment, into `out`; none for another pet. */
export const mythicStill = (
  skin: PetSkin,
  view: PetView,
  out: MythicSprite[],
) => mythicSprites(skin, MYTHIC_STILL_S, { view, moving: false }, out);

/**
 * Draws `picture` (pet-paint.ts paintPet, the pet in `view`) with those
 * sprites round it, the canvas in the art's units. `stand`: where it stands,
 * for what never moves with its pose (mythic-fx-canvas.ts).
 */
export function drawStillPet(
  g: CanvasRenderingContext2D,
  skin: PetSkin,
  picture: CanvasImageSource,
  view: PetView,
  sprites: MythicSprite[],
  stand?: PetStand,
) {
  const { x, y, size } = PET_STILL_BOX;
  drawWithMythic(
    g,
    mythicStill(skin, view, sprites),
    MYTHIC_STILL_S,
    {},
    () => g.drawImage(picture, x, y, size, size),
    stand,
  );
}
