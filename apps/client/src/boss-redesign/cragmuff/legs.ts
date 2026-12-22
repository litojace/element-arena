// Short stout legs: a woolly cuff, a taupe shin, a fringe of hair over a big
// cloven hoof. (0, 0) is the hip.
import { alpha, tone } from "../kit/color";
import { blob, inside, line, linear, wash, type Ctx } from "../kit/brush";
import { paintLock } from "../kit/lock";
import type { Materials } from "./palette";

export interface LegShape {
  length: number;
  /** Half the shin's width. */
  width: number;
}
export function paintLeg(
  ctx: Ctx,
  view: number,
  far: boolean,
  { length, width: w }: LegShape,
  m: Materials,
) {
  const side = view === 2,
    dim = far ? 0.24 : 0,
    top = length * 0.42;
  const shin = blob([
    { x: -w * 1.05, y: -8 },
    { x: w * 1.05, y: -8 },
    { x: w, y: top },
    { x: w * 1.1, y: length - 9 },
    { x: -w * 1.1, y: length - 9 },
    { x: -w, y: top },
  ]);
  ctx.fillStyle = linear(ctx, { x: -w, y: 0 }, { x: w, y: 0 }, [
    [0, tone(m.face, 0.74 - dim)],
    [0.45, tone(m.face, 0.56 - dim)],
    [1, tone(m.face, 0.26 - dim)],
  ]);
  ctx.fill(shin);
  // The coat's shade falls on the top of the leg.
  inside(ctx, shin, () =>
    wash(
      ctx,
      0,
      2,
      w * 1.6,
      length * 0.42,
      alpha(m.shade, 0.6),
      alpha(m.shade, 0),
    ),
  );
  line(ctx, shin, m.line, 1.5);
  paintHoof(ctx, side, far, length, w, m);
  // The fringe over the hoof.
  for (const [x, a, light] of [
    [-w * 0.72, 112, 0.6],
    [w * 0.72, 68, 0.36],
    [0, 92, 0.5],
  ])
    paintLock(
      ctx,
      {
        at: { x, y: length - 23 },
        angle: (a * Math.PI) / 180,
        length: 14,
        width: 12,
        curl: x > 0 ? 0.5 : -0.5,
        light: light - dim,
        strands: 2,
      },
      m.face,
      m.ink,
      1.1,
    );
}

function paintHoof(
  ctx: Ctx,
  side: boolean,
  far: boolean,
  length: number,
  w: number,
  m: Materials,
) {
  const y0 = length - 15,
    lift = far ? 0 : 0.18;
  // Two toes; from the side the near one covers most of the other.
  const toes = side
    ? [
        [w * 0.55, w * 0.95],
        [-w * 0.05, w * 1.2],
      ]
    : [
        [w * 0.58, w * 0.66],
        [-w * 0.58, w * 0.66],
      ];
  for (const [x, half] of toes) {
    const toe = new Path2D();
    toe.moveTo(x - half * 0.8, y0);
    toe.quadraticCurveTo(x - half * 1.25, length - 2, x - half * 0.8, length);
    toe.quadraticCurveTo(x, length + 1.6, x + half * 0.9, length);
    toe.quadraticCurveTo(
      x + half * (side ? 1.5 : 1.25),
      length - 3,
      x + half * 0.8,
      y0,
    );
    toe.closePath();
    ctx.fillStyle = linear(
      ctx,
      { x: x - half, y: y0 },
      { x: x + half * 0.7, y: length },
      [
        [0, tone(m.hoof, 0.72 + lift)],
        [0.4, tone(m.hoof, 0.42 + lift)],
        [1, tone(m.hoof, 0.05)],
      ],
    );
    ctx.fill(toe);
    line(ctx, toe, m.line, 1.4);
    const shine = new Path2D();
    shine.moveTo(x - half * 0.62, y0 + 6);
    shine.quadraticCurveTo(
      x - half * 0.72,
      length - 5,
      x - half * 0.5,
      length - 3.4,
    );
    line(ctx, shine, alpha("#fff0dc", far ? 0.14 : 0.42), 1.7);
  }
}
