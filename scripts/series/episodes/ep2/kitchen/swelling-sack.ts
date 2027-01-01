/** The flour sack from the spark on: dented where it is hit, rounder and
 *  rounder, its seams glowing, until it bursts. Its art is in cm, its foot at
 *  (0, 0), 80 wide and 110 tall (goods.ts). */
import { newCanvas, type Picture } from "../../../engine/paint";

export interface Swelling {
  /** 0 as it stands there, 1 as round as cloth can be. */
  round: number;
  /** How deep the hit still is, 0 to 1. */
  dent: number;
}
/** Of its width, and of its height, at its roundest. */
const WIDER = 0.44,
  TALLER = 0.1,
  /** The hit, up from its foot, and how far round it the cloth gives, in cm. */
  HIT = { up: 60, half: 17, deep: 0.17 } as const,
  ROOM = 1.6;

/** How much wider than it is drawn it is, so high up. */
export function widthAt(up: number, tall: number, { round, dent }: Swelling) {
  const k = Math.min(1, Math.max(0, up / tall)),
    bulge = Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * k)) ** 0.8,
    pressed = Math.exp(-(((up - HIT.up) / HIT.half) ** 2));
  return 1 + WIDER * round * bulge - HIT.deep * dent * pressed;
}
/** The same picture, swollen: drawn again strip by strip. */
export function swollen(art: Picture, by: Swelling): Picture {
  const { canvas, c } = newCanvas(
      art.canvas.width * ROOM,
      art.canvas.height * 1.3,
    ),
    dense = art.canvas.height / art.h,
    foot = canvas.height - (art.y + art.h) * dense,
    middle = canvas.width / 2,
    grows = 1 + TALLER * by.round,
    tall = -art.y;
  for (let row = 0; row < art.canvas.height; row++) {
    const y = art.y + row / dense,
      wide = art.canvas.width * widthAt(-y, tall, by),
      left = -art.x / art.w;
    c.drawImage(
      art.canvas,
      ...([0, row, art.canvas.width, 1] as const),
      ...([middle - wide * left, foot + y * dense * grows] as const),
      ...([wide, grows + 0.6] as const),
    );
  }
  return {
    ...{ canvas, x: -middle / dense, y: -foot / dense },
    ...{ w: canvas.width / dense, h: canvas.height / dense },
  };
}
