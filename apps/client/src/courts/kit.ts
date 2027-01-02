/**
 * Painting tools the painters of pictures share (the Lobby's dens, the story's
 * backdrops): the same camera and shade as the raid worlds (world-art/).
 */
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { css, type RGB } from "../world-art/kit";
import type { Ctx } from "./types";

/** The camera's squash of the ground: a ground circle of radius r is drawn r
 * wide and r·K tall. */
export const K = WORLD_ART.groundY;
const SHADOW = WORLD_ART.shadow;

/**
 * Every shadow drawn solid into one layer, then blurred onto the ground once,
 * so overlaps never stack darker. Works at any bake scale.
 */
export function shadowLayer(
  c: Ctx,
  draw: (s: Ctx) => void,
  alpha: number = SHADOW.alpha,
  blur: number = SHADOW.blur,
  tint = "20,24,12",
) {
  // Blurred shadows are soft: worked out at half the canvas's resolution.
  const q = 0.5;
  const t = c.getTransform();
  const k = (Math.hypot(t.a, t.b) || 1) * q;
  const cw = Math.ceil(c.canvas.width * q),
    ch = Math.ceil(c.canvas.height * q);
  const solid = document.createElement("canvas");
  solid.width = cw;
  solid.height = ch;
  const s = solid.getContext("2d")!;
  s.setTransform(t.a * q, t.b * q, t.c * q, t.d * q, t.e * q, t.f * q);
  s.fillStyle = "#000";
  s.strokeStyle = "#000";
  draw(s);
  const soft = document.createElement("canvas");
  soft.width = cw;
  soft.height = ch;
  const b = soft.getContext("2d")!;
  b.shadowColor = `rgba(${tint},${alpha})`;
  b.shadowBlur = blur * k;
  b.shadowOffsetX = cw + 100;
  b.drawImage(solid, -(cw + 100), 0);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.imageSmoothingQuality = "high";
  c.drawImage(soft, 0, 0, c.canvas.width, c.canvas.height);
  c.restore();
  solid.width = solid.height = soft.width = soft.height = 0;
}
/** A soft round light or shade (additive with "lighter"). */
export function blob(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: RGB,
  alpha: number,
) {
  c.save();
  c.translate(x, y);
  c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, css(color, alpha));
  g.addColorStop(1, css(color, 0));
  c.fillStyle = g;
  c.fillRect(-rx, -rx, rx * 2, rx * 2);
  c.restore();
}

/**
 * A texture painted texel by texel over a world rect, at `cell` world px per
 * texel, smoothed up (big areas stay cheap to bake).
 */
export function texture(
  c: Ctx,
  x0: number,
  y0: number,
  w: number,
  h: number,
  cell: number,
  color: (wx: number, wy: number) => RGB | [number, number, number, number],
) {
  const tw = Math.max(1, Math.ceil(w / cell)),
    th = Math.max(1, Math.ceil(h / cell));
  const img = new ImageData(tw, th);
  for (let j = 0; j < th; j++)
    for (let i = 0; i < tw; i++) {
      const col = color(x0 + (i + 0.5) * cell, y0 + (j + 0.5) * cell);
      const k = (j * tw + i) * 4;
      img.data[k] = col[0];
      img.data[k + 1] = col[1];
      img.data[k + 2] = col[2];
      img.data[k + 3] = col.length > 3 ? (col as number[])[3] : 255;
    }
  const cv = document.createElement("canvas");
  cv.width = tw;
  cv.height = th;
  cv.getContext("2d")!.putImageData(img, 0, 0);
  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.drawImage(cv, x0, y0, tw * cell, th * cell);
  c.restore();
  cv.width = cv.height = 0;
}
