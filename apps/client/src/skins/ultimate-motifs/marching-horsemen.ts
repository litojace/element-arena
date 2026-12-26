import type { Frame } from "../epic-signature-fx";

/**
 * Duskveil's ultimate in Hồn Việt: the paper horsemen of its marching lantern
 * step out of it and ride round in the candle's light, lances up
 * (tailored/props/turning-lantern.ts).
 */
const PAPER = 0xffd98a,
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
  const { s } = f,
    count = f.full ? 4 : 3;
  for (let i = 0; i < count; i++) {
    const turn = f.t / 900 + (i / count) * TAU,
      near = Math.sin(turn) > 0,
      g = near ? f.g : f.under,
      reach = 38 * s * Math.min(1, f.boost);
    const x = f.x + Math.cos(turn) * reach,
      y =
        f.chest +
        (Math.sin(turn) * 11 - 3 + Math.abs(Math.sin(f.t / 150 + i)) * -1.4) *
          s,
      // It narrows as it turns away at either end, and rides the other way behind.
      way = -Math.sin(turn),
      wide = Math.sign(way || 1) * Math.max(0.3, Math.abs(way)) * s;
    g.fillStyle(PAPER, 0.42).fillEllipse(x, y, 21 * Math.abs(wide), 23 * s);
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
