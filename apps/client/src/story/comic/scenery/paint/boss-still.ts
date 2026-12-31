// A 2.0 raid boss held still on a 2D canvas, for a picture painted ahead of
// the game (a comic's scenery, a sticker). The battle's rig places the same
// pieces, as images.
import {
  paintAtlas,
  type Atlas,
  type PieceSpec,
} from "../../../../boss-redesign/kit/atlas";

/** One piece where the battle puts it, in the boss's units from its place on the floor. */
export interface PlacedPiece {
  piece: string;
  x: number;
  y: number;
  rot: number;
  sx: number;
  sy: number;
  alpha: number;
  /** Light, added to what is under it. */
  glow?: boolean;
}

/**
 * These pieces, painted `sharper` times as fine as the battle's. Each stays
 * whole: a 2D canvas shows a line where two cells of one piece meet.
 */
export const paintFiner = (pieces: readonly PieceSpec[], sharper: number) =>
  paintAtlas(
    pieces.map((piece) => ({ ...piece, q: piece.q * sharper, whole: true })),
  );

/**
 * Draw the pieces, back to front, with the boss's place on the floor at
 * (`x`, `y`) and `scale` canvas units for each of its own.
 */
export function drawPieces(
  ctx: CanvasRenderingContext2D,
  { canvas, frames }: Atlas,
  placed: PlacedPiece[],
  { x, y, scale }: { x: number; y: number; scale: number },
) {
  for (const p of placed) {
    const at = frames[p.piece];
    if (!at) throw Error(`boss-still: no piece "${p.piece}" painted`);
    ctx.save();
    ctx.imageSmoothingQuality = "high";
    ctx.globalAlpha *= Math.max(0, Math.min(1, p.alpha));
    if (p.glow) ctx.globalCompositeOperation = "lighter";
    ctx.translate(x + p.x * scale, y + p.y * scale);
    ctx.rotate(p.rot);
    ctx.scale(p.sx * scale, p.sy * scale);
    ctx.drawImage(
      canvas,
      at.x,
      at.y,
      at.w,
      at.h,
      -at.ox,
      -at.oy,
      at.w / at.q,
      at.h / at.q,
    );
    ctx.restore();
  }
}
