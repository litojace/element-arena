// Dots, rings and arcs with only as many sides as their size needs. The game's
// own circles always have a hundred, however small: a ring of froth drawn with
// them is twenty thousand triangles, and a weak phone feels every one.
import type Phaser from "phaser";
import { TAU } from "./motion";

type Pen = Phaser.GameObjects.Graphics;
/** A side may stray this far from the true curve (px of the court). */
const STRAY = 0.12;

/**
 * How many sides make a curve of radius `r` look round, over `sweep`, no side
 * further from it than `stray`.
 */
export const sidesOf = (r: number, sweep = TAU, stray = STRAY) =>
  Math.max(3, Math.ceil(sweep / (2 * Math.acos(1 - Math.min(0.2, stray / r)))));

/** A small filled circle. */
export function dot(
  g: Pen,
  color: number,
  alpha: number,
  { x, y, r }: { x: number; y: number; r: number },
) {
  if (r > 0)
    g.fillStyle(color, alpha).fillEllipse(x, y, r * 2, r * 2, sidesOf(r));
}
/** A small circle's line, in the pen's own line style. */
export function ring(g: Pen, x: number, y: number, r: number) {
  if (r > 0) g.strokeEllipse(x, y, r * 2, r * 2, sidesOf(r));
}
/** A piece of a circle's line, in the pen's own line style. */
export function bow(
  g: Pen,
  x: number,
  y: number,
  r: number,
  from: number,
  to: number,
) {
  const sides = sidesOf(r, Math.abs(to - from));
  g.beginPath();
  for (let i = 0; i <= sides; i++) {
    const a = from + ((to - from) * i) / sides;
    if (i) g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    else g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.strokePath();
}
