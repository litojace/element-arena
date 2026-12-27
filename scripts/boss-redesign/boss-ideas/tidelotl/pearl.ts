// The pearl it rules the tides with, set in a scallop shell on its brow.
import {
  dot,
  inside,
  line,
  linear,
  radial,
  wash,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import type { Pt } from "../../../../apps/client/src/boss-redesign/kit/view";

const LOBES = 7,
  /** The fan opens this far to each side of straight down. */
  OPEN = 1.42;

/** A scallop hanging from `at`, `r` the pearl's own radius. */
export function paintPearl(ctx: Ctx, at: Pt, r: number) {
  ctx.save();
  ctx.translate(at.x, at.y);
  // The shade it throws on the brow.
  wash(
    ctx,
    1.5,
    r * 0.9,
    r * 2.2,
    r * 1.6,
    "rgba(6,60,78,0.55)",
    "rgba(6,60,78,0)",
    0,
    0.5,
  );
  const wide = r * 1.95,
    tall = r * 1.62,
    rim = (a: number, k = 1): Pt => ({
      x: Math.sin(a) * wide * k,
      y: Math.cos(a) * tall * k,
    }),
    angle = (i: number) => -OPEN + (2 * OPEN * i) / LOBES,
    fan = new Path2D();
  fan.moveTo(0, -r * 0.3);
  fan.lineTo(rim(-OPEN, 0.94).x, rim(-OPEN, 0.94).y);
  for (let i = 0; i < LOBES; i++) {
    const c = rim((angle(i) + angle(i + 1)) / 2, 1.2),
      q = rim(angle(i + 1), 0.94);
    fan.quadraticCurveTo(c.x, c.y, q.x, q.y);
  }
  fan.closePath();
  line(ctx, fan, "#60163a", 4.4);
  ctx.fillStyle = linear(
    ctx,
    { x: -wide * 0.6, y: -r },
    { x: wide * 0.5, y: tall },
    [
      [0, "#ffd9d6"],
      [0.4, "#ff93a8"],
      [1, "#c8406c"],
    ],
  );
  ctx.fill(fan);
  inside(ctx, fan, () => {
    for (let i = 0; i < LOBES; i++) {
      const groove = new Path2D(),
        ridge = new Path2D(),
        a = rim(angle(i), 1.1),
        m = rim((angle(i) + angle(i + 1)) / 2 - 0.03, 0.96);
      groove.moveTo(0, 0);
      groove.lineTo(a.x, a.y);
      if (i) line(ctx, groove, "rgba(122,31,69,0.7)", 1.5);
      ridge.moveTo(m.x * 0.62, m.y * 0.62);
      ridge.lineTo(m.x, m.y);
      line(ctx, ridge, "rgba(255,240,236,0.75)", 1.7);
    }
    wash(
      ctx,
      1,
      r * 0.35,
      r * 1.3,
      r * 1.2,
      "rgba(96,22,56,0.75)",
      "rgba(96,22,56,0)",
      0,
      0.6,
    );
  });
  // Nacre: white where the sky lies on it, rose and sea-green round its edge.
  dot(ctx, 0, 0, r + 1.5, r + 1.5, "#4a3560");
  const ball = new Path2D();
  ball.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, { x: -r * 0.3, y: -r * 0.35 }, r * 1.45, [
    [0, "#ffffff"],
    [0.42, "#f6eefb"],
    [0.75, "#cdbfe6"],
    [1, "#8f7fbb"],
  ]);
  ctx.fill(ball);
  inside(ctx, ball, () => {
    wash(
      ctx,
      r * 0.6,
      -r * 0.1,
      r * 0.6,
      r * 0.8,
      "rgba(255,170,204,0.6)",
      "rgba(255,170,204,0)",
    );
    wash(
      ctx,
      -r * 0.35,
      r * 0.62,
      r * 0.8,
      r * 0.42,
      "rgba(140,240,222,0.75)",
      "rgba(140,240,222,0)",
    );
  });
  dot(ctx, -r * 0.36, -r * 0.42, r * 0.28, r * 0.19, "#ffffff", -0.5);
  dot(
    ctx,
    r * 0.42,
    r * 0.46,
    r * 0.12,
    r * 0.09,
    "rgba(255,255,255,0.9)",
    -0.5,
  );
  ctx.restore();
}
