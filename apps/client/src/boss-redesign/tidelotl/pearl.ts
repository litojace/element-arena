// The pearl on Tidelotl's brow, in its scallop of coral: its weak point once
// it is stranded, so the brightest and roundest thing on it.
import {
  dot,
  inside,
  line,
  linear,
  radial,
  ribbon,
  wash,
  type Ctx,
} from "../kit/brush";
import { alpha, tone } from "../kit/color";
import type { Pt } from "../kit/view";
import type { Materials } from "./palette";

export const PEARL_R = 13.5;
/** The pearl's middle, over the shell's hinge. */
export const PEARL_Y = -4;
export const PEARL_BOX: [number, number, number, number] = [-36, -24, 36, 32];

/** How the shell lies on the brow in a view. */
export interface Lie {
  /** How much of its width shows, 1 square to us. */
  wide: number;
  /** How far down the brow runs from straight down, toward the nose. */
  lean: number;
  /** The pearl's middle: it stands out from the brow, seen from the side. */
  ball: Pt;
}
/** The pearl is round from everywhere; only its shell turns with the brow. */
export function paintPearl(ctx: Ctx, lie: Lie, m: Materials) {
  ctx.save();
  ctx.translate(0, PEARL_Y);
  ctx.rotate(-lie.lean);
  ctx.translate(0, -PEARL_Y);
  paintShell(ctx, lie.wide, m);
  ctx.restore();
  paintBall(ctx, lie.ball, m);
}
/** The scallop: a fan opening downward behind the pearl. */
function paintShell(ctx: Ctx, wide: number, m: Materials) {
  const RIBS = 11,
    shell = new Path2D(),
    at = (i: number, r: number) => {
      const a = Math.PI * (0.02 + (0.96 * i) / RIBS);
      return {
        x: Math.cos(a) * r * 1.16 * wide,
        y: Math.sin(a) * r * 0.86 + 1,
      };
    };
  for (let i = 0; i < RIBS; i++) {
    const [a, b, tip] = [at(i, 26), at(i + 1, 26), at(i + 0.5, 28.6)],
      fan = new Path2D();
    fan.moveTo(0, -2);
    fan.lineTo(a.x, a.y);
    fan.quadraticCurveTo(tip.x * 1.05, tip.y * 1.05, b.x, b.y);
    fan.closePath();
    shell.addPath(fan);
    ctx.fillStyle = linear(ctx, { x: 0, y: 0 }, tip, [
      [0.35, tone(m.shell, 0.22)],
      [0.72, tone(m.shell, 0.56)],
      [1, tone(m.shell, 0.86)],
    ]);
    ctx.fill(fan);
    line(ctx, fan, tone(m.shell, 0.1, 0.75), 1);
    line(
      ctx,
      ribbon([
        { ...at(i + 0.42, 15), w: 0.2 },
        { ...at(i + 0.42, 24.5), w: 0.9 },
      ]),
      tone(m.shell, 1, 0.65),
      0.6,
    );
  }
  // The pearl's shade on it, and on nothing beside it.
  inside(ctx, shell, () =>
    wash(
      ctx,
      0,
      PEARL_Y + 4,
      PEARL_R * 1.35,
      PEARL_R * 1.2,
      tone(m.shell, 0, 0.6),
      tone(m.shell, 0, 0),
    ),
  );
}
function paintBall(ctx: Ctx, { x, y }: Pt, m: Materials) {
  const r = PEARL_R;
  ctx.save();
  ctx.translate(x, 0);
  ctx.fillStyle = radial(
    ctx,
    { x: 0, y },
    r,
    [
      [0, tone(m.pearl, 1)],
      [0.42, tone(m.pearl, 0.84)],
      [0.8, tone(m.pearl, 0.42)],
      [1, tone(m.pearl, 0.1)],
    ],
    { x: -r * 0.32, y: y - r * 0.36 },
  );
  ctx.beginPath();
  ctx.arc(0, y, r, 0, Math.PI * 2);
  ctx.fill();
  const ball = new Path2D();
  ball.arc(0, y, r, 0, Math.PI * 2);
  inside(ctx, ball, () => {
    // Its luster: rose and sea-green bands, and light from the water below.
    wash(
      ctx,
      -4,
      y + 5,
      r * 0.8,
      r * 0.36,
      alpha("#ffc4dc", 0.55),
      alpha("#ffc4dc", 0),
      0.3,
    );
    wash(
      ctx,
      5,
      y + 1,
      r * 0.5,
      r * 0.4,
      alpha("#b8f6ec", 0.6),
      alpha("#b8f6ec", 0),
      -0.5,
    );
    wash(
      ctx,
      2,
      y + r * 0.86,
      r * 0.7,
      r * 0.26,
      alpha(m.glow, 0.7),
      alpha(m.glow, 0),
    );
  });
  dot(ctx, -4.6, y - 5.4, 4, 2.9, m.gleam, -0.6);
  dot(ctx, 4.4, y + 5.4, 1.5, 1.1, alpha(m.gleam, 0.9), -0.6);
  ctx.restore();
}
