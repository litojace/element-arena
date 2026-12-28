// One lit scene as a piece of a boss's page.
import type { PieceSpec } from "../kit/atlas";
import type { Ctx } from "../kit/brush";
import { vec, type Vec, type View } from "../kit/view";
import { paintFine, type Part } from "./scene";

export interface ScenePiece {
  name: string;
  box: PieceSpec["box"];
  /** Page pixels per unit. */
  q: number;
  /** How large the boss stands, of the model's own size. */
  size: number;
  view: View;
  parts: Part[];
  /** The body point it turns about; the floor under it, unless told. */
  joint?: Vec;
  /** Does the floor throw its light and shade on it? */
  floor?: boolean;
  /** Show only this much of it, in the model's units about the joint. */
  within?: Path2D;
}
const FLOOR = vec(0, 0, 0);

export const scenePiece = ({
  name,
  box,
  q,
  size,
  view,
  parts,
  joint = FLOOR,
  floor = false,
  within,
}: ScenePiece): PieceSpec => ({
  name,
  box,
  q,
  paint(ctx: Ctx) {
    const at = view.at(joint);
    ctx.scale(size, size);
    ctx.save();
    if (within) ctx.clip(within);
    ctx.translate(-at.x, -at.y);
    paintFine(ctx, parts, view, { floor });
    ctx.restore();
  },
});
