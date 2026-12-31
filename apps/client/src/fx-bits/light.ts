import type { Fx } from "../fx-engine";

/** Glitter and the healing plus, for every skill made of light. */
export const GOLD = 0xffd76a;
export const CREAM = 0xfff6d6;
export const INK = 0x4a3a18;

export function glitter(
  fx: Fx,
  x: number,
  y: number,
  n: number,
  color: number,
  power = 1,
) {
  fx.burst({
    x,
    y,
    z: 18,
    count: n,
    kind: "mote",
    color: [color, GOLD, CREAM],
    speed: [30 * power, 140 * power],
    up: [40, 160 * power],
    life: [0.6, 1.2],
    size: [1, 1.8],
    grav: 120,
    drag: 2.2,
  });
}

/** A healing plus: dark outline, coloured body, soft light. */
export function healPlus(
  fx: Fx,
  x: number,
  y: number,
  s: number,
  color: number,
  alpha: number,
) {
  if (alpha <= 0 || s <= 0) return;
  fx.solid
    .fillStyle(INK, 0.4 * alpha)
    .fillRect(x - s * 0.42, y - s * 1.12, s * 0.84, s * 2.24)
    .fillRect(x - s * 1.12, y - s * 0.42, s * 2.24, s * 0.84);
  fx.solid
    .fillStyle(color, alpha)
    .fillRect(x - s * 0.3, y - s, s * 0.6, s * 2)
    .fillRect(x - s, y - s * 0.3, s * 2, s * 0.6);
  fx.solid
    .fillStyle(CREAM, alpha)
    .fillRect(x - s * 0.12, y - s * 0.75, s * 0.24, s * 1.5);
  fx.glow(x, y, s * 2.6, color, 0.35 * alpha);
}
