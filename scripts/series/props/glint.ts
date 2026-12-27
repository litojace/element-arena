/** A small four-pointed twinkle: something is spotless. */
import { INK } from "../../../apps/client/src/lobby-dens/kit";
import { bump, ease } from "../engine/time";

const STAR = new Path2D(
  "M0 -10Q1.4 -1.4 10 0Q1.4 1.4 0 10Q-1.4 1.4 -10 0Q-1.4 -1.4 0 -10Z",
);
const LASTS = 0.6;

/** It grows and goes again, from `from` on, about (x, y). */
export function drawGlint(
  c: CanvasRenderingContext2D,
  t: number,
  from: number,
  { x, y, size = 1 }: { x: number; y: number; size?: number },
) {
  const shown = bump(t, from, from + LASTS);
  if (shown <= 0.02) return;
  c.save();
  c.translate(x, y);
  c.rotate(0.5 * ease(t, from, from + LASTS));
  c.scale(size * shown, size * shown);
  c.globalAlpha = Math.min(1, shown * 1.6);
  c.lineJoin = "round";
  c.lineWidth = 2.6;
  c.strokeStyle = INK;
  c.stroke(STAR);
  c.fillStyle = "#fffdf2";
  c.fill(STAR);
  c.restore();
}
