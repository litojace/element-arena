/**
 * What the game marks on a paw, for one a scene draws itself: the two short
 * creases between its fingers (plush/arm-rest.ts), and Mossloth's three long
 * claws (plush/mossloth.ts). In the body's own art units, from the middle of
 * the paw's round end: `x` across the arm, `y` on past its end.
 */
import type { LimbFur } from "./furs";

/** The creases: how far across the paw, from where on, and how long. */
const CREASES = { across: 0.42, from: -0.6, long: 8, wide: 1.7, ink: 0.55 };
/** Clip to the paw first: they run out over its edge. */
export function drawCreases(
  c: CanvasRenderingContext2D,
  { ink }: LimbFur,
  half: number,
) {
  const { across, from, long, wide } = CREASES;
  c.save();
  c.globalAlpha *= CREASES.ink;
  c.strokeStyle = ink;
  c.lineWidth = wide;
  c.lineCap = "round";
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(side * across * half, from);
    c.lineTo(side * across * half, from + long);
    c.stroke();
  }
  c.restore();
}

/** The end of an arm or a leg that comes over something from behind it: low
 *  and round, nothing marked on it. Its middle is at (0, 0). */
export function drawGrip(
  c: CanvasRenderingContext2D,
  { middle, sole, ink }: LimbFur,
  /** Half as wide as it is, and half as high. */
  { half, high }: { half: number; high: number },
  outline: number,
) {
  const shape = new Path2D(
    `M${-half} ${0.1 * high}Q${-half} ${-high} 0 ${-high}Q${half} ${-high} ${half} ${0.1 * high}Q${half} ${high} 0 ${high}Q${-half} ${high} ${-half} ${0.1 * high}Z`,
  );
  const light = c.createLinearGradient(0, -high, 0, high);
  light.addColorStop(0, middle);
  light.addColorStop(1, sole);
  c.fillStyle = light;
  c.fill(shape);
  c.strokeStyle = ink;
  c.lineWidth = outline;
  c.lineJoin = "round";
  c.stroke(shape);
}

/** Mossloth's claws from the front, as the game writes them, about the end of
 *  the arm they grow from: they hook to the picture's right. */
const CLAWS = new Path2D(
  "M-5.4 8.2q-.8 5 2.6 7.4M.4 9q0 5 3.4 7.2M6 6.2q1 5 4.4 6.8",
);
const IVORY = "#fff3d8";
/** Under the paw they grow from. `curls` is the way they hook. */
export function drawClaws(
  c: CanvasRenderingContext2D,
  { ink }: LimbFur,
  curls: 1 | -1,
) {
  c.save();
  c.scale(curls, 1);
  c.lineCap = c.lineJoin = "round";
  for (const [color, wide] of [
    [ink, 5.6],
    [IVORY, 2.6],
  ] as const) {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.stroke(CLAWS);
  }
  c.restore();
}
