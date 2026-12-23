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
  /** Added light (a glow). */
  add?: boolean;
}
/** Where a still stands: the floor under it on the canvas, and its size. */
export interface StillPlace {
  x: number;
  y: number;
  /** Canvas px to a world px. */
  k: number;
}

/** The pieces a pose shows, and those that cover them or hold them. */
export function piecesFor(
  pieces: readonly PieceSpec[],
  placements: readonly Pick<StillPlacement, "piece">[],
): PieceSpec[] {
  const wanted = new Set(placements.map((p) => p.piece));
  const byName = new Map(pieces.map((p) => [p.name, p]));
  // (A set goes on through what is added to it on the way.)
  for (const name of wanted) {
    const piece = byName.get(name);
    if (!piece) throw Error(`boss still: no piece "${name}" is painted`);
    for (const cover of piece.under ?? []) wanted.add(cover);
    if (piece.hangs) wanted.add(piece.hangs.behind);
  }
  return pieces.filter((p) => wanted.has(p.name));
}

/** Draw `placements`, back to front, from `pieces` painted for them. */
export function drawStill(
  ctx: CanvasRenderingContext2D,
  pieces: PieceSpec[],
  placements: readonly StillPlacement[],
  { x, y, k }: StillPlace,
) {
  const { canvas, frames, splits } = paintAtlas(piecesFor(pieces, placements));
  ctx.imageSmoothingQuality = "high";
  for (const p of withCells([...placements], splits)) {
    const f = frames[p.piece];
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
    if (p.add) ctx.globalCompositeOperation = "lighter";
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
