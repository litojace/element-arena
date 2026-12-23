// A redesigned boss as one still picture on a canvas (the story's painted
// scenery): the pieces its pose shows, placed as its rig places them.
import { paintAtlas, type PieceSpec } from "./atlas";
import { withCells } from "./split";

/** One image of a pose, as every boss's placements give it. */
export interface StillPlacement {
  key: string;
  piece: string;
  x: number;
  y: number;
  rot: number;
  sx: number;
  sy: number;
  alpha: number;
}
/** Where a still stands: the floor under it on the canvas, and its size. */
export interface StillPlace {
  x: number;
  y: number;
  /** Canvas px to a world px. */
  k: number;
}

/** Draw `placements`, back to front, from `pieces` painted for them. */
export function drawStill(
  ctx: CanvasRenderingContext2D,
  pieces: PieceSpec[],
  placements: readonly StillPlacement[],
  { x, y, k }: StillPlace,
) {
  const { canvas, frames, splits } = paintAtlas(pieces);
  for (const p of withCells([...placements], splits)) {
    const f = frames[p.piece];
    if (!f) throw Error(`boss still: no piece "${p.piece}" on its page`);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
    ctx.translate(x + p.x * k, y + p.y * k);
    ctx.rotate(p.rot);
    ctx.scale((p.sx * k) / f.q, (p.sy * k) / f.q);
    ctx.drawImage(
      canvas,
      f.x,
      f.y,
      f.w,
      f.h,
      -f.ox * f.q,
      -f.oy * f.q,
      f.w,
      f.h,
    );
    ctx.restore();
  }
}
