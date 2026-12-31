/**
 * Paints one patch of the game's swell (../water) for a court: cut from its
 * tile, in the court's own light, thinning to nothing on every side.
 */
import { canvas2d } from "../app/canvas2d";
import { LOOP } from "../water/sheets";
import { hash } from "../water/swell";
import { type Box, drawLoop } from "../water/water-marks";
import type { Ctx } from "./types";

export interface SwellPatch {
  /** Its size, and the size the swell's tile is laid at, world px. */
  size: { w: number; h: number };
  tile: { w: number; h: number };
  /** The court's light in the swell. */
  tint: string;
  /** Which patch it is: each is another place and moment of the swell. */
  id: number;
  /** Take away what the water passes round, from the patch's corner. */
  cut?: (q: Ctx) => void;
}

export function paintSwellPatch(c: Ctx, patch: SwellPatch) {
  const { size, tile, tint, id, cut } = patch,
    { w, h } = size,
    cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const q = canvas2d(cv, `a court's swell, patch ${id}`),
    boxes: Box[] = [];
  for (let x = -hash(id, 11) * tile.w; x < w; x += tile.w)
    for (let y = -hash(id, 12) * tile.h; y < h; y += tile.h)
      boxes.push([x, y, tile.w, tile.h]);
  drawLoop(q, "face-day", hash(id, 13) * LOOP, boxes, { top: 0, end: h });
  q.globalCompositeOperation = "source-atop";
  q.fillStyle = tint;
  q.fillRect(0, 0, w, h);
  q.globalCompositeOperation = "destination-out";
  q.fillStyle = "#000";
  if (cut) cut(q);
  q.globalCompositeOperation = "destination-in";
  q.translate(w / 2, h / 2);
  q.scale(w / 2, h / 2);
  const soft = q.createRadialGradient(0, 0, 0.3, 0, 0, 1);
  soft.addColorStop(0, "#000");
  soft.addColorStop(0.6, "rgba(0,0,0,0.55)");
  soft.addColorStop(1, "rgba(0,0,0,0)");
  q.fillStyle = soft;
  q.fillRect(-1, -1, 2, 2);
  c.drawImage(cv, 0, 0);
  cv.width = cv.height = 0;
}
