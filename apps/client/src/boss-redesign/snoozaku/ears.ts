// Snoozaku's ears: small round cups with a thick cream rim, rosy inside,
// each hanging from its root at (0, 0) as a view shows it.
import {
  dot,
  inside,
  line,
  linear,
  radial,
  wash,
  type Ctx,
} from "../kit/brush";
import { alpha, seeded, tone } from "../kit/color";
import { add, unit, vec, type Pt } from "../kit/view";
import type { Box } from "./body";
import type { Materials } from "./palette";
import { HEAD_VIEWS } from "./shape";

const R = 14.5;
export const EAR_BOX: Box = [-30, -30, 30, 26];
export type Side = 1 | -1;
/** Its root on the head, and which way the cup opens. */
const root = (side: Side) => vec(53 * side, 18, -3);
const opens = (side: Side) => unit(vec(0.5 * side, 0.12, 0.86));

export interface Ear {
  at: Pt;
  /** Before the head, or behind it. */
  front: boolean;
}
/** Where an ear hangs in a view, or null where the head hides it. */
export function earAt(view: number, side: Side): Ear | null {
  if (view === 2 && side === 1) return null;
  const q = HEAD_VIEWS[view].at(root(side));
  return { at: { x: q.x, y: q.y }, front: q.z > 20 };
}
export function paintEar(ctx: Ctx, view: number, side: Side, m: Materials) {
  const V = HEAD_VIEWS[view],
    n = opens(side),
    out = unit(vec(side, 0.35, -0.35)),
    facing = V.turn(n).z,
    c = V.turn(add(vec(0, 0, 0), out, R * 0.62)),
    // The cup's own right as the view shows it: how wide it looks.
    right = V.turn(unit(vec(n.z, 0, -n.x))),
    wide = Math.max(0.5, Math.hypot(right.x, right.y)),
    disc = (r: number, x = 0, y = 0) => {
      const p = new Path2D();
      p.ellipse(c.x + x, -c.y + y, r * wide, r, 0, 0, Math.PI * 2);
      return p;
    };
  const shell = disc(R);
  ctx.fillStyle = linear(
    ctx,
    { x: c.x - R, y: -c.y - R },
    { x: c.x + R, y: -c.y + R },
    facing > 0
      ? [
          [0, tone(m.wool, 0.98)],
          [0.55, tone(m.wool, 0.68)],
          [1, tone(m.wool, 0.32)],
        ]
      : [
          [0, tone(m.fur, 0.92)],
          [0.55, tone(m.fur, 0.6)],
          [1, tone(m.fur, 0.28)],
        ],
  );
  ctx.fill(shell);
  const rand = seeded(side + 7),
    ramp = facing > 0 ? m.wool : m.fur;
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2,
      r = R * (0.82 + rand() * 0.2),
      hair = new Path2D(),
      [x, y] = [c.x + Math.cos(a) * r * wide, -c.y + Math.sin(a) * r],
      l = 2 + rand() * 2.4;
    hair.moveTo(x, y);
    hair.lineTo(x + Math.cos(a + 0.5) * l, y + Math.sin(a + 0.5) * l);
    line(
      ctx,
      hair,
      tone(ramp, 0.55 + 0.45 * rand() - 0.25 * Math.sin(a), 0.85),
      0.7,
    );
  }
  if (facing <= 0) return;
  const cup = disc(R * 0.68, side * 0.6, 0.8);
  ctx.fillStyle = radial(ctx, { x: c.x, y: -c.y + 3 }, R * 0.9, [
    [0, tone(m.rose, 0.78)],
    [0.6, tone(m.rose, 0.55)],
    [1, tone(m.rose, 0.18)],
  ]);
  ctx.fill(cup);
  inside(ctx, cup, () => {
    wash(
      ctx,
      c.x - side * 2,
      -c.y - R * 0.6,
      R * 0.8,
      R * 0.5,
      tone(m.rose, 0, 0.55),
      tone(m.rose, 0, 0),
    );
    wash(
      ctx,
      c.x + 1,
      -c.y + R * 0.42,
      R * 0.4,
      R * 0.24,
      tone(m.rose, 0.98, 0.7),
      tone(m.rose, 0.98, 0),
    );
  });
  line(ctx, cup, tone(m.rose, 0.05, 0.5), 0.9);
  dot(
    ctx,
    c.x - R * 0.5 * wide,
    -c.y - R * 0.72,
    2.6,
    1.3,
    alpha(m.gleam, 0.6),
    -0.6,
  );
}
