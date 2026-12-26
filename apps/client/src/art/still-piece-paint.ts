import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { menuShadow } from "../fighter-art";
import { MENU_GROUND_FLAT } from "../ground";
import { canvasGraphics } from "../skins/fx-canvas";
import { stillPiece, type PieceSlot } from "../skins/still-piece";

/**
 * An Entrance or Victory on a still fighter, in art units: Low's Wardrobe
 * shows it as one picture (still-cosmetics.ts), the same still moment as
 * with Reduce motion (skins/still-piece.ts).
 */
type G = Phaser.GameObjects.Graphics;
export interface WornPiece {
  slot: PieceSlot;
  id: string;
}

/** Art units in a rig unit, the pieces' own (rig.ts). */
export const RIG_UNIT = 2;
/** The part of the art any piece takes, with room to spare (measured over
 *  every one: -281 to 465 across, -391 to 265 down). Only what a piece
 *  covers of it is kept (still-cosmetics.ts). */
export const PIECE_BOX = { x: -330, y: -440, w: 860, h: 760 } as const;

/** Where a piece's origin is in the art: `fighterFeet` above the ground. */
export const originOf = (champion: CharacterId) => {
  const { cx, cy } = menuShadow(champion);
  return { x: cx, y: cy - WORLD_ART.fighterFeet * RIG_UNIT };
};

/** Draws it on two canvases whose transforms already map art units. */
export function paintStillPiece(
  behind: CanvasRenderingContext2D,
  front: CanvasRenderingContext2D,
  { slot, id }: WornPiece,
  champion: CharacterId,
) {
  const piece = stillPiece(slot, id);
  const { x, y } = originOf(champion);
  const [under, over] = [behind, front].map((c) => {
    c.save();
    // The fighter's own picture stays put, so what it stands on goes lower.
    c.translate(x, y + piece.lift * RIG_UNIT);
    c.scale(RIG_UNIT, RIG_UNIT);
    return canvasGraphics(c) as unknown as G;
  });
  // With all its extras: painted once, it costs no frame.
  piece.draw(under, over, { flat: MENU_GROUND_FLAT });
  for (const c of [behind, front]) c.restore();
}
