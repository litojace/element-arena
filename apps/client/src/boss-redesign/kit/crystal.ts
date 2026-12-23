// A six-sided crystal point: a lit face, a middle face and a shaded one,
// each with its own bevel at the tip.
import { tone, type Ramp } from "./color";
import { line, linear, type Ctx } from "./brush";
import type { Pt } from "./view";

export interface Crystal {
  root: Pt;
  /** Which way it grows (screen radians, −π/2 up). */
  angle: number;
  length: number;
  width: number;
}
export function paintCrystal(
  ctx: Ctx,
  { root, angle, length, width }: Crystal,
  ramp: Ramp,
  edge: string,
) {
  ctx.save();
  ctx.translate(root.x, root.y);
  ctx.rotate(angle + Math.PI / 2);
  const w = width / 2,
    shoulder = -length * 0.7,
    tip = { x: w * 0.1, y: -length };
  // Across: the left face, the middle and the right, from root to shoulder.
  const xs = [-w, -w * 0.3, w * 0.42, w],
    lift = [0, 5, 3, -1].map((d) => shoulder + d * (length / 60));
  const lights = [0.86, 0.66, 0.32];
  for (let i = 0; i < 3; i++) {
    const face = new Path2D();
    face.moveTo(xs[i] * 0.8, 0);
    face.lineTo(xs[i], lift[i]);
    face.lineTo(xs[i + 1], lift[i + 1]);
    face.lineTo(xs[i + 1] * 0.8, 0);
    face.closePath();
    ctx.fillStyle = linear(ctx, { x: 0, y: 0 }, { x: 0, y: shoulder }, [
      [0, tone(ramp, lights[i] - 0.28)],
      [0.5, tone(ramp, lights[i] + 0.04)],
      [1, tone(ramp, lights[i] - 0.06)],
    ]);
    ctx.fill(face);
    const bevel = new Path2D();
    bevel.moveTo(xs[i], lift[i]);
    bevel.lineTo(tip.x, tip.y);
    bevel.lineTo(xs[i + 1], lift[i + 1]);
    bevel.closePath();
    ctx.fillStyle = tone(ramp, lights[i] + 0.16);
    ctx.fill(bevel);
    line(ctx, bevel, tone(ramp, 1, 0.55), width * 0.045);
    line(ctx, face, tone(ramp, 1, 0.3), width * 0.04);
  }
  const outline = new Path2D();
  outline.moveTo(xs[0] * 0.8, 0);
  outline.lineTo(xs[0], lift[0]);
  outline.lineTo(tip.x, tip.y);
  outline.lineTo(xs[3], lift[3]);
  outline.lineTo(xs[3] * 0.8, 0);
  line(ctx, outline, edge, 1.8);
  ctx.restore();
}
