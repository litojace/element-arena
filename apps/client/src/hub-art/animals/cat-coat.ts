import type { Ctx } from "./kit";

/** The tabby's colors, in every view of it. */
export const COAT = "#f0a254",
  STRIPE = "#b95f22",
  LIGHT = "#ffd9a2",
  WHITE = "#fff6ea",
  LINE = "#65361c";

/** A tabby's stripe: from the spine down a side, tapering to a point. */
export function stripe(
  g: Ctx,
  x: number,
  y: number,
  dx: number,
  dy: number,
  w: number,
) {
  g.beginPath();
  g.moveTo(x - w, y);
  g.quadraticCurveTo(x - w + dx * 0.1, y + dy * 0.6, x + dx, y + dy);
  g.quadraticCurveTo(x + w + dx * 0.5, y + dy * 0.5, x + w, y);
  g.closePath();
  g.fill();
}
