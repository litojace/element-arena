/**
 * The king's bubble going (tidelotl-fx.ts): its film tears into short
 * pieces that fly out, shrink and are gone within half a second, among a
 * spray of drops. Never a whole ring: that reads as a thing left behind.
 */
import type { Fx } from "../../fx-engine";
import { lowGraphics } from "../../graphics-quality";

export interface KingBurst {
  /** Its middle and size (px) as it went, and when (s). */
  x: number;
  y: number;
  r: number;
  at: number;
}

const LASTS = 0.42;
/** The pieces of film: where round it (turns), and how long each is (radians). */
const PIECES = [
  [0.02, 0.34],
  [0.13, 0.2],
  [0.21, 0.42],
  [0.35, 0.16],
  [0.43, 0.3],
  [0.56, 0.24],
  [0.64, 0.4],
  [0.78, 0.18],
  [0.87, 0.32],
] as const;

/** It goes: the drops fly now, the film is drawn by drawKingBurst. */
export function burstKing(
  fx: Fx,
  burst: KingBurst,
  reduced: boolean,
): KingBurst | undefined {
  if (reduced) return undefined;
  const { x, y, r } = burst;
  fx.burst({
    x,
    y,
    z: 10,
    count: lowGraphics() ? 14 : 30,
    kind: "drop",
    color: [0xe6fbff, 0x9fe8f4, 0xffd6ea],
    speed: [r, r * 4.5],
    up: [60, 190],
    life: [0.35, 0.7],
    size: [2, 4.5],
    grav: 620,
  });
  return burst;
}

/** The film flying apart at `t`; false once nothing is left of it. */
export function drawKingBurst(fx: Fx, { x, y, r, at }: KingBurst, t: number) {
  const u = (t - at) / LASTS;
  if (u < 0 || u >= 1) return false;
  const out = 1 - (1 - u) ** 2;
  PIECES.forEach(([turn, long], i) => {
    const far = r * (1 + (0.34 + 0.12 * (i % 3)) * out),
      middle = turn * Math.PI * 2 + (i % 2 ? 0.12 : -0.12) * out,
      half = (long / 2) * (1 - u) * 1.5;
    fx.solid
      .lineStyle(1 + 3 * (1 - u), i % 3 ? 0xffffff : 0xffd6ea, 0.9 * (1 - u))
      .beginPath()
      .arc(x, y, far, middle - half, middle + half)
      .strokePath();
  });
  return true;
}
