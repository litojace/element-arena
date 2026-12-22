/**
 * The last star sparks of a dream that popped (chapter 4, panel 7), round
 * whoever's face it wore. A picture of its own: the comic fades it out.
 */
import { blob, css, hash01, type Ctx } from "./brush";
import { HEIGHTS } from "./heights-light";

export const SPARKS_BOX = { w: 420, h: 360 } as const;

export function starSparks(c: Ctx) {
  const n = 17;
  for (let i = 0; i < n; i++) {
    // Round the edge, uneven, none in the middle (someone stands there).
    const a = ((i + hash01(i, 5) * 0.7) / n) * Math.PI * 2;
    const d = 0.74 + hash01(i, 6) * 0.2;
    const x = SPARKS_BOX.w / 2 + Math.cos(a) * d * 190;
    const y = SPARKS_BOX.h / 2 + Math.sin(a) * d * 160;
    const r = 5 + hash01(i, 7) * 11;
    const col = [HEIGHTS.goldLit, HEIGHTS.crystal, HEIGHTS.cream][i % 3];
    blob(c, x, y, r * 2, r * 2, col, 0.45);
    // Four points, drawn in to the middle.
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      const t = (k * Math.PI) / 4;
      const q = k % 2 ? r * 0.26 : r;
      c.lineTo(x + Math.sin(t) * q, y - Math.cos(t) * q);
    }
    c.closePath();
    c.fillStyle = css(HEIGHTS.lampCore);
    c.fill();
  }
}
