import type { G } from "../../fx-kits";
import { rounded } from "../../ultimate-fx/rounded";
import type { Pt } from "../../ultimate-fx/solids";

/** A chestnut's outline, its point up: [across, down], 1 is its radius. */
const OUTLINE: [number, number][] = [
  [0, -1.35],
  [0.4, -0.9],
  [1, -0.3],
  [0.98, 0.42],
  [0.55, 0.88],
  [-0.55, 0.88],
  [-0.98, 0.42],
  [-1, -0.3],
  [-0.4, -0.9],
];
const NUT = {
  ink: 0x2a1006,
  shell: 0x8a3f1a,
  shellLit: 0xd0762f,
  flesh: 0xf7dc9c,
  toast: 0xd99a4e,
};

/** Half a roasted chestnut, its cut side to us: a thin glossy shell round
 * golden flesh, toasted at its rim, with the groove down its middle. */
export function nutHalf(
  g: G,
  x: number,
  y: number,
  r: number,
  turn: number,
  alpha: number,
) {
  if (alpha <= 0) return;
  const [c, s] = [Math.cos(turn), Math.sin(turn)],
    at = ([u, v]: [number, number], k = 1): Pt => ({
      x: x + (u * c - v * s) * r * k,
      y: y + (u * s + v * c) * r * k,
    }),
    shape = (k: number) =>
      rounded(
        OUTLINE.map((p) => at(p, k)),
        2,
      );
  g.lineStyle(4.2, NUT.ink, alpha).strokePoints(shape(1), true, true);
  g.fillStyle(NUT.shell, alpha).fillPoints(shape(1), true);
  g.fillStyle(NUT.toast, alpha).fillPoints(shape(0.8), true);
  g.fillStyle(NUT.flesh, alpha).fillPoints(shape(0.64), true);
  g.lineStyle(r * 0.13, NUT.toast, alpha).strokePoints(
    [at([0.04, -0.62]), at([-0.1, -0.1]), at([0.08, 0.44])],
    false,
  );
  // The light on the shell's upper left.
  g.lineStyle(r * 0.14, NUT.shellLit, alpha).strokePoints(
    [
      { x: x - r * 0.86, y: y + r * 0.02 },
      { x: x - r * 0.72, y: y - r * 0.44 },
      { x: x - r * 0.4, y: y - r * 0.76 },
    ],
    false,
  );
}
