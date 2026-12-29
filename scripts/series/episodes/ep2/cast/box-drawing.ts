/** The one place where episode 2 draws the box: held, on a head, alone or in
 *  the air, all come here. Its foot's middle is at 0, 0, in its own units. */
import { put } from "../../../engine/paint";
import { markBox, type Marking } from "../../../engine/subjects";
import type { Box } from "../../../props/box";

/** The middle plank's end beyond the right rope, in the drawing's units, and how
 *  far a knock drives it out. */
const PLANK_END = { x: 47, y: -38.6, w: 6, h: 18.4, out: 4.6 } as const;
function drawPlankOut(
  c: CanvasRenderingContext2D,
  { canvas, x, y, w }: Box["body"],
  knocked: number,
) {
  const { out, ...end } = PLANK_END,
    dense = canvas.width / w,
    by = out * knocked;
  c.fillStyle = "#b27a45";
  c.fillRect(end.x, end.y, by + 0.5, end.h);
  c.drawImage(
    canvas,
    ...([(end.x - x) * dense, (end.y - y) * dense] as const),
    ...([end.w * dense, end.h * dense] as const),
    ...([end.x + by, end.y, end.w, end.h] as const),
  );
  // (The grooves over and under it, as far as it is out.)
  c.fillStyle = "#4a2114";
  for (const groove of [end.y - 1, end.y + end.h - 0.6])
    c.fillRect(end.x, groove, by + 4.4, 1.6);
}
/** `knocked`, 0 to 1: how far a knock has the plank's end out. */
export function drawTheBox(pen: Marking, box: Box, knocked = 0) {
  const { c } = pen;
  put(c, box.body);
  if (knocked) drawPlankOut(c, box.body, knocked);
  put(c, box.lid);
  markBox(pen);
}
