import type Phaser from "phaser";
import type { CharacterId } from "@arena/shared";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { menuShadow } from "../fighter-art";
import { MENU_GROUND_FLAT } from "../ground";
import { canvasGraphics } from "../skins/fx-canvas";
import type { PieceSlot, StillWearer } from "../skins/still-piece";
import { playedPieces } from "../skins/still-skin-piece";
import { HEAD_TOP_ART, RIG_ART } from "./still-cosmetics-paint";

/**
 * An Entrance or Victory on a still fighter, in art units: Low's Wardrobe
 * shows it as one picture (still-cosmetics.ts), the same still moment as
 * with Reduce motion (skins/still-piece.ts).
 */
type G = Phaser.GameObjects.Graphics;
/** What a fighter plays as it arrives or wins: the Entrance or Victory it
 *  wears, and what its Legendary skin brings (still-skin-piece.ts). */
export interface PlayedPiece {
  slot: PieceSlot;
  id?: string | null;
  skin?: string | null;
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

/** The fighter as a stage shows it: standing, facing the camera. */
const wearerOf = (champion: CharacterId): StillWearer => ({
  standing: (menuShadow(champion).cy - HEAD_TOP_ART) / RIG_UNIT,
  headX: (RIG_ART.x - menuShadow(champion).cx) / RIG_UNIT,
  angle: Math.PI / 2,
});

/** Draws it on two canvases whose transforms already map art units. */
export function paintStillPiece(
  behind: CanvasRenderingContext2D,
  front: CanvasRenderingContext2D,
  { slot, id, skin }: PlayedPiece,
  champion: CharacterId,
) {
  const pieces = playedPieces(slot, skin, id),
    lift = Math.max(...pieces.map((piece) => piece.lift));
  const { x, y } = originOf(champion);
  const [under, over] = [behind, front].map((c) => {
    c.save();
    // The fighter's own picture stays put, so what it stands on goes lower.
    c.translate(x, y + lift * RIG_UNIT);
    c.scale(RIG_UNIT, RIG_UNIT);
    return canvasGraphics(c) as unknown as G;
  });
  // With all its extras: painted once, it costs no frame.
  const view = {
    flat: MENU_GROUND_FLAT,
    who: champion,
    wearer: wearerOf(champion),
  };
  for (const piece of pieces) piece.draw(under, over, view);
  for (const c of [behind, front]) c.restore();
}
