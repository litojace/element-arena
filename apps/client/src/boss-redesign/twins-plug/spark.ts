// The current they run on: the little bolt that dances between Fizz's prongs,
// and the charge that shows under a bell once it is open to be hit.
import { dot, line, radial, wash, type Ctx } from "../kit/brush";
import { alpha } from "../kit/color";
import type { Pt } from "../kit/view";
import { forked, paintBolts } from "../twins/bolt";
import { COLORS } from "../twins/palette";
import type { Pre } from "../twins/shape";
import { INKS } from "./palette";
import { PRONG, SIZE } from "./shape";

type Box = [number, number, number, number];
const pt = (x: number, y: number): Pt => ({ x, y });

export const ZAP_BOX: Box = [-15, -10, 15, 10];
/** From blade to blade, in the sheet's units about the middle between them. */
const GAP = PRONG.x - PRONG.wide;
const ZAPS: Pt[][] = [
  [pt(-GAP, 3), pt(-5, -5), pt(3, 6), pt(GAP, -2)],
  [pt(-GAP, -3), pt(-7, 5), pt(5, -6), pt(GAP, 3)],
];
export const ZAP_SHAPES = ZAPS.map((_, n) => n);
/** Dark round it, so it shows on a light floor as on a dark one. */
export function paintZap(ctx: Ctx, n: number) {
  ctx.scale(SIZE, SIZE);
  const bolt = new Path2D();
  for (const { x, y } of ZAPS[n]) bolt.lineTo(x, y);
  line(ctx, bolt, INKS.fz.line.calm, 6.4);
  line(ctx, bolt, "#ffd23a", 3.8);
  line(ctx, bolt, "#fffdf0", 2.2);
}

const HEART = 9.5;
export const HEART_BOX: Box = [-20, -20, 20, 20];
export function paintHeart(ctx: Ctx, pre: Pre) {
  const { jelly, eyes } = INKS[pre],
    [r, g, b] = jelly.calm(0.75),
    body = `rgb(${r | 0},${g | 0},${b | 0})`;
  ctx.fillStyle = radial(
    ctx,
    pt(0, 0),
    HEART,
    [
      [0, "#ffffff"],
      [0.45, "#fffdf0"],
      [0.8, body],
      [1, eyes.lid],
    ],
    pt(-2, -2.4),
  );
  ctx.beginPath();
  ctx.arc(0, 0, HEART, 0, Math.PI * 2);
  ctx.fill();
  paintBolts(
    ctx,
    [0.3, 1.9, 3.4, 4.9].flatMap((a, i) =>
      forked(
        pt(Math.cos(a) * 2, Math.sin(a) * 2),
        pt(Math.cos(a) * 8.4, Math.sin(a) * 8.4),
        i * 13 + 5,
        0.55,
      ).slice(0, 2),
    ),
    COLORS[pre].spark,
    COLORS[pre].glow,
  );
  wash(ctx, -3.2, -4.4, 3.4, 2.2, "#ffffff", alpha("#ffffff", 0), -0.5);
  dot(ctx, 3.8, 4.6, 1.1, 0.9, alpha("#ffffff", 0.8));
}
