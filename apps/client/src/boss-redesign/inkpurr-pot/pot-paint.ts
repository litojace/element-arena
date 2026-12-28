// What is painted on the pot, all the way round it: crescent moons, stars and
// curling clouds; and the cracks its temper puts in the glaze, ink seeping out
// of them. Laid out flat, as wide as the pot is round.
import { canvas2d } from "../../app/canvas2d";
import type { Ctx } from "../kit/brush";

/** Units round the pot, and how many to a radian. */
const PER_TURN = 84,
  ROUND = Math.PI * 2 * PER_TURN,
  TALL = 100,
  /** Canvas pixels to a unit. */
  FINE = 3;

type Cover = (turn: number, y: number) => number;
/** A flat drawing as a cover of the pot: how much of it lies at an angle and a height. */
function wrapped(what: string, draw: (ctx: Ctx) => void): Cover {
  const c = document.createElement("canvas");
  c.width = Math.round(ROUND * FINE);
  c.height = TALL * FINE;
  const ctx = canvas2d(c, what, { willReadFrequently: true });
  ctx.strokeStyle = ctx.fillStyle = "#000";
  ctx.lineCap = ctx.lineJoin = "round";
  // Three times over, so what crosses the seam goes on past it.
  for (const lap of [-1, 0, 1]) {
    ctx.setTransform(FINE, 0, 0, FINE, c.width / 2 + lap * c.width, 0);
    draw(ctx);
  }
  const { data } = ctx.getImageData(0, 0, c.width, c.height);
  const at = (i: number, j: number) =>
    j < 0 || j >= c.height
      ? 0
      : data[(j * c.width + ((i + c.width) % c.width)) * 4 + 3] / 255;
  // Between its pixels: a thin line stays smooth.
  return (turn, y) => {
    const u = (turn * PER_TURN + ROUND / 2) * FINE - 0.5,
      v = (TALL - 4 - y) * FINE - 0.5,
      i = Math.floor(u),
      j = Math.floor(v),
      [a, b] = [u - i, v - j];
    return (
      (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) +
      (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b
    );
  };
}

function cloud(ctx: Ctx, x: number, y: number, size: number, flip: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -size : size, size);
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-20, 8);
  ctx.bezierCurveTo(-24, -4, -8, -8, -6, 2);
  ctx.moveTo(-9, -4);
  ctx.bezierCurveTo(-8, -18, 14, -18, 13, -3);
  ctx.bezierCurveTo(12, 5, 2, 4, 3, -2);
  ctx.moveTo(12, -8);
  ctx.bezierCurveTo(22, -12, 28, 0, 20, 8);
  ctx.lineTo(-20, 8);
  ctx.stroke();
  ctx.restore();
}
function moon(ctx: Ctx, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.arc(0, 0, 19, -0.75, 0.75, true);
  ctx.arc(10, 0, 13.8, 1.3, -1.3, false);
  ctx.fill();
  ctx.restore();
}
function star(ctx: Ctx, x: number, y: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2,
      out = i % 2 ? r * 0.35 : r * 1.4;
    ctx.lineTo(x + Math.cos(a) * out, y + Math.sin(a) * out);
  }
  ctx.fill();
}
/** Half of its round: a big moon, a small one a quarter turn on, clouds between. */
function nightSky(ctx: Ctx) {
  for (const half of [0, ROUND / 2]) {
    ctx.save();
    ctx.translate(half, 0);
    moon(ctx, 0, 52, 1);
    for (const [x, y, r] of [
      [29, 40, 5],
      [-33, 48, 4],
      [36, 63, 3.4],
      [-28, 67, 3],
      [110, 34, 3.6],
      [154, 38, 3],
    ])
      star(ctx, x, y, r);
    cloud(ctx, 74, 66, 0.95, true);
    cloud(ctx, -74, 66, 0.95, false);
    moon(ctx, ROUND / 4, 52, 0.62);
    ctx.restore();
  }
  ctx.lineWidth = 1.6;
  for (const y of [84, 88.5]) {
    ctx.beginPath();
    ctx.moveTo(-ROUND / 2, y);
    ctx.lineTo(ROUND / 2, y);
    ctx.stroke();
  }
}

/** A crack from the rim down: the chapter it comes in, where, how far down, and which way it wanders. */
type Crack = [from: 2 | 3, at: number, down: number, wander: number];
const CRACKS: Crack[] = [
  [2, 44, 58, -1],
  [2, -92, 52, 1],
  [2, 172, 60, 1],
  [2, -205, 50, -1],
  [3, -24, 74, -1],
  [3, 100, 70, 1],
  [3, -150, 72, -1],
  [3, 236, 66, 1],
];
function crack(ctx: Ctx, [, at, down, wander]: Crack, seeps: number) {
  const joints = 5,
    x = (i: number) => at + wander * (i * 4.4 + (i % 2 ? 6 : -3)) * (i ? 1 : 0),
    y = (i: number) => 8 + (down * i) / joints;
  ctx.beginPath();
  for (let i = 0; i <= joints; i++) ctx.lineTo(x(i), y(i));
  // It branches once.
  ctx.moveTo(x(2), y(2));
  ctx.lineTo(x(2) - wander * 9, y(2) + 9);
  ctx.lineTo(x(2) - wander * 11, y(2) + 17);
  ctx.lineWidth = 2;
  ctx.stroke();
  // Ink wells out of the branch and runs a little way down.
  const long = 7 + 12 * seeps,
    sx = x(2) - wander * 11,
    sy = y(2) + 15;
  ctx.lineWidth = 3.4 + seeps * 1.6;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(sx, sy + long);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(sx, sy + long, 3 + seeps * 1.5, 0, Math.PI * 2);
  ctx.fill();
}

const once = <T>(make: () => T) => {
  let made: T | undefined;
  return () => (made ??= make());
};
/** Its night sky in cobalt. */
export const sky = once(() => wrapped("the ink pot's glaze", nightSky));
const cracksOf = [2, 3].map((phase) =>
  once(() =>
    wrapped(`the ink pot's cracks, chapter ${phase}`, (ctx) =>
      CRACKS.filter(([from]) => from <= phase).forEach((c) =>
        crack(ctx, c, phase - 2),
      ),
    ),
  ),
);
/** Its cracks and the ink in them, chapter by chapter. */
export const cracks = (phase: number): Cover =>
  phase < 2 ? () => 0 : cracksOf[phase - 2]();
