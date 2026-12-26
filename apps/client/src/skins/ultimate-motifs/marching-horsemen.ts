import type { Frame } from "../epic-signature-fx";
import { lightBehind } from "../light-behind";

/**
 * Duskveil's ultimate in Hồn Việt: its marching lantern opens and turns round
 * it, a paper horseman with his lance up on each lit pane
 * (tailored/props/turning-lantern.ts, drawn small).
 */
const PAPER = 0xffe3a0,
  FRAME = 0xc9252b,
  GILT = 0xf2b53c,
  SHADOW = 0x3a1f16;
const TAU = Math.PI * 2;
/** One rider that goes right, a unit's distance round the saddle. */
const HORSE = [
  [-6, 0.6],
  [-7.4, 3.6],
  [-5.6, 2.2],
  [-6.2, 8],
  [-4.4, 8],
  [-3.4, 4],
  [2, 4],
  [4.4, 7.4],
  [5.8, 6.4],
  [4.6, 2],
  [7, -1.6],
  [9, -0.6],
  [8.8, -2.8],
  [6, -4.8],
  [3, -0.6],
  [1.6, 0],
  [1.4, -5],
  [-1.4, -5],
  [-2, 0],
] as const;

export function marchingHorsemenMotif(f: Frame) {
  const s = f.s * 0.8,
    count = f.full ? 4 : 3;
  for (let i = 0; i < count; i++) {
    const turn = f.t / 900 + (i / count) * TAU,
      near = Math.sin(turn) > 0,
      g = near ? f.g : f.under,
      reach = 46 * s * Math.min(1, f.boost);
    const x = f.x + Math.cos(turn) * reach,
      y =
        f.chest +
        (Math.sin(turn) * 14 - 1 + Math.abs(Math.sin(f.t / 150 + i)) * -1.4) *
          s,
      // It narrows as it turns away at either end, and rides the other way behind.
      way = -Math.sin(turn),
      wide = Math.sign(way || 1) * Math.max(0.3, Math.abs(way)) * s;
    const half = 10.6 * Math.abs(wide),
      top = y - 13 * s,
      tall = 23 * s;
    // The candle's light round the pane, and its gilt edge inside the frame.
    if (f.full) lightBehind(g, { x, y: top + tall / 2 }, 21 * s, PAPER, 0.5);
    g.fillStyle(PAPER, 0.88).fillRect(x - half, top, half * 2, tall);
    g.lineStyle(1.7 * s, FRAME, 1).strokeRect(x - half, top, half * 2, tall);
    if (f.full)
      g.lineStyle(0.9 * s, GILT, 1).strokeRect(
        x - half + 1.3 * s,
        top + 1.3 * s,
        Math.max(0, half * 2 - 2.6 * s),
        tall - 2.6 * s,
      );
    g.fillStyle(SHADOW, 0.95).fillPoints(
      HORSE.map(([dx, dy]) => ({ x: x + dx * wide, y: y + dy * s })),
      true,
    );
    g.fillCircle(x, y - 6.8 * s, 1.9 * s);
    g.lineStyle(0.9 * s, SHADOW, 0.95).lineBetween(
      x + 3.4 * wide,
      y + 1.4 * s,
      x + 5.4 * wide,
      y - 11.4 * s,
    );
  }
}
