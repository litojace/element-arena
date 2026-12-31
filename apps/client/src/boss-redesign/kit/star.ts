// The stars round a dizzy boss's head.
import { tone, type Ramp } from "./color";
import { line, linear, type Ctx } from "./brush";

/** A plump five-pointed star about (0, 0), its lit half and its shaded one. */
export function paintStar(ctx: Ctx, gold: Ramp, size = 11) {
  const corner = (i: number) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2,
      r = i % 2 ? size * 0.52 : size;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  };
  const star = new Path2D();
  for (let i = 0; i < 10; i++) {
    const p = corner(i);
    if (i) star.lineTo(p.x, p.y);
    else star.moveTo(p.x, p.y);
  }
  star.closePath();
  ctx.fillStyle = linear(
    ctx,
    { x: -size * 0.6, y: -size },
    { x: size * 0.5, y: size },
    [
      [0, tone(gold, 1)],
      [0.5, tone(gold, 0.78)],
      [1, tone(gold, 0.45)],
    ],
  );
  ctx.fill(star);
  // Each point folds along its middle: the side away from the light is darker.
  for (let i = 0; i < 10; i += 2) {
    const [tip, next] = [corner(i), corner(i + 1)],
      fold = new Path2D();
    fold.moveTo(0, 0);
    fold.lineTo(tip.x, tip.y);
    fold.lineTo(next.x, next.y);
    fold.closePath();
    ctx.fillStyle = tone(gold, 0.35, 0.35);
    ctx.fill(fold);
  }
  line(ctx, star, tone(gold, 0.95, 0.8), 0.9);
}
