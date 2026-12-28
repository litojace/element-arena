/**
 * What the game marks on a paw, for one a scene draws itself: the two short
 * creases between its fingers (plush/arm-rest.ts), and Mossloth's three long
 * claws (plush/mossloth.ts). In the body's own art units, from the middle of
 * the paw's round end: `x` across the arm, `y` on past its end.
 */
import type { Point } from "../engine/arms";
import { mix } from "../engine/time";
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
 *  and round, a paw's two creases down to its edge if it is `creased`. Its
 *  middle is at (0, 0). */
export function drawGrip(
  c: CanvasRenderingContext2D,
  fur: LimbFur,
  /** Half as wide as it is, and half as high. */
  { half, high, creased }: { half: number; high: number; creased?: boolean },
  outline: number,
) {
  const { ink } = fur,
    [top, under] = creased ? [fur.tip, fur.middle] : [fur.middle, fur.sole];
  const shape = new Path2D(
    `M${-half} ${0.1 * high}Q${-half} ${-high} 0 ${-high}Q${half} ${-high} ${half} ${0.1 * high}Q${half} ${high} 0 ${high}Q${-half} ${high} ${-half} ${0.1 * high}Z`,
  );
  const light = c.createLinearGradient(0, -high, 0, high);
  light.addColorStop(0, top);
  light.addColorStop(1, under);
  c.fillStyle = light;
  c.fill(shape);
  if (creased) {
    c.save();
    c.clip(shape);
    drawCreases(c, fur, half);
    c.restore();
  }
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

/** Mossloth's two tufts, one on each half of an arm: as the game marks them
 *  (plush/mossloth.ts), along the arm and a little off its middle. */
const TUFTS = { along: [0.74, 0.5], off: 1.6, long: 6.4, wide: 1.9, ink: 0.42 };
export function drawTufts(
  c: CanvasRenderingContext2D,
  { ink }: LimbFur,
  { shoulder, elbow, paw }: { shoulder: Point; elbow: Point; paw: Point },
) {
  const { along, off, long, wide } = TUFTS;
  c.save();
  c.globalAlpha *= TUFTS.ink;
  c.strokeStyle = ink;
  c.lineWidth = wide;
  c.lineCap = "round";
  [
    [shoulder, elbow],
    [elbow, paw],
  ].forEach(([a, b], i) => {
    c.save();
    c.translate(mix(a.x, b.x, along[i]), mix(a.y, b.y, along[i]));
    c.rotate(Math.atan2(a.x - b.x, b.y - a.y));
    c.beginPath();
    c.moveTo(off, -long / 2);
    c.quadraticCurveTo(-off, 0, -off, long / 2);
    c.stroke();
    c.restore();
  });
  c.restore();
}
