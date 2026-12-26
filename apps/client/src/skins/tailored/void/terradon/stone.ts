import { mixHex } from "../../../../champion-markings";
import { flat, group, line } from "../../../../champion-redesign/kit";
import { blackSteel } from "../../armor/steel";
import { fabric } from "../../fabric";
import type { Kit } from "../../types";

/** The Obsidian Bulwark's steel: mossy black, and the green light in it. */
export const STEEL = {
  ...blackSteel("#8dff5a", "#efffdf"),
  deep: "#0c120d",
  base: "#354034",
  light: "#96a98e",
  edge: "#deebd2",
};
export const INK = "#0a0e08";
export const QUILT = fabric("cotton", "#27331f", {
  light: "#6d8060",
  deep: "#0b0f08",
});

/** Lava glass, broken sharp: its lit face, its dark one, light in its edges. */
const GLASS = { lit: "#5d7264", face: "#1d2a22", dark: "#070b09" };
export interface Shard {
  /** Where its foot stands, how tall, how wide, how it leans (degrees). */
  x: number;
  y: number;
  tall: number;
  half: number;
  turn: number;
}
export const shard = (
  k: Kit,
  name: string,
  { x, y, tall, half, turn }: Shard,
) => {
  const at = (v: number) => (-tall * v).toFixed(1),
    w = half.toFixed(1),
    d = `M-${w} 3L-${(half * 1.1).toFixed(1)} ${at(0.6)}L${(half * 0.2).toFixed(1)} ${at(1)}L${(half * 1.1).toFixed(1)} ${at(0.68)}L${w} 3Z`,
    ridge = `M${(half * 0.2).toFixed(1)} ${at(1)}L${(half * 0.3).toFixed(1)} ${at(0.56)}L${(half * 0.1).toFixed(1)} 3`;
  return group(
    k.form(
      d,
      k.linear(
        name,
        [-half, -tall, half, 0],
        [
          [0, "#dff5e2"],
          [0.12, GLASS.lit],
          [0.45, GLASS.face],
          [1, GLASS.dark],
        ],
      ),
      flat(
        `${ridge}H${w}L${(half * 1.1).toFixed(1)} ${at(0.68)}Z`,
        GLASS.dark,
        0.72,
      ) +
        // Its light, caught low in the glass.
        flat(
          `M-${w} 3H${w}V${at(0.36)}L0 ${at(0.24)}L-${w} ${at(0.42)}Z`,
          k.linear(
            `${name}g`,
            [0, -tall * 0.42, 0, 3],
            [
              [0, STEEL.rune, 0],
              [1, STEEL.rune, 0.95],
            ],
          ),
        ) +
        line(ridge, mixHex(STEEL.rune, "#ffffff", 0.45), 1.5, 0.95) +
        line(d, STEEL.rune, 2.4, 0.55),
    ),
    `translate(${x} ${y}) rotate(${turn})`,
  );
};
/** Courses of cut stone: rows `tall` high, the joints staggered. */
export const courses = (
  [x, y, width, height]: readonly [number, number, number, number],
  tall: number,
  sag = 0,
) => {
  const rows = Math.ceil(height / tall);
  let d = "";
  for (let r = 0; r < rows; r++) {
    const v = y + r * tall;
    d += `M${x} ${v}Q${x + width / 2} ${v + sag * 2} ${x + width} ${v}`;
    for (let c = r % 2 ? 0.5 : 1; c * tall * 1.9 < width; c++)
      d += `M${(x + c * tall * 1.9).toFixed(1)} ${(v + sag * 0.7).toFixed(1)}v${tall}`;
  }
  return line(d, STEEL.deep, 1.9, 0.85);
};
/** A row of merlons: teeth on a wall from x to x + width, their foot on y. */
export const merlons = (
  [x, y]: readonly [number, number],
  width: number,
  teeth: number,
  tall: number,
) => {
  const step = width / (teeth * 2 - 1);
  let d = `M${x} ${y}`;
  for (let i = 0; i < teeth; i++) {
    const a = x + step * i * 2;
    d += `L${a.toFixed(1)} ${y - tall}L${(a + step).toFixed(1)} ${y - tall}L${(a + step).toFixed(1)} ${y}`;
    if (i < teeth - 1) d += `L${(a + step * 2).toFixed(1)} ${y}`;
  }
  return d;
};
