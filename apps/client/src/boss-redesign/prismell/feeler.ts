// One of Prismell's feelers, standing up from its root at (0, 0): a slim
// violet stalk with a bead of purple glass.
import {
  dot,
  line,
  linear,
  radial,
  ribbon,
  wash,
  type Ctx,
} from "../kit/brush";
import { alpha, tone } from "../kit/color";
import { HEAD_VIEWS, FEELER } from "./shape";
import type { Box } from "./body";
import type { Materials } from "./palette";
import { add, unit, vec } from "../kit/view";

const BEAD = 7.6;
export const FEELER_BOX: Box = [-16, -56, 16, 14];
export const FEELER_ROOT = { x: 0, y: 4, r: 12 };

/** Where the two stand on the head in a view: root, lean and length seen. */
export const feelersAt = (view: number) =>
  ([1, -1] as const).map((side) => {
    const V = HEAD_VIEWS[view],
      { root, way, long } = FEELER,
      a = V.at(vec(root.x * side, root.y, root.z)),
      b = V.at(
        add(
          vec(root.x * side, root.y, root.z),
          unit(vec(way.x * side, way.y, way.z)),
          long,
        ),
      );
    return {
      x: a.x,
      y: a.y,
      z: a.z,
      rot: Math.atan2(b.x - a.x, a.y - b.y),
      // Its bead is drawn on it: never squeezed much.
      len: Math.max(0.88, Math.hypot(b.x - a.x, b.y - a.y) / long),
    };
  });

export function paintFeeler(ctx: Ctx, dim: boolean, m: Materials) {
  const top = -FEELER.long,
    skin = dim ? m.ash : m.skin,
    glass = dim ? m.ash : m.bead,
    stalk = ribbon(
      [0, 0.2, 0.5, 0.8, 1].map((t) => ({
        x: Math.sin(t * Math.PI) * 1.4,
        y: 3 + (top + 4) * t,
        w: 4.6 - 2.5 * Math.pow(t, 0.6),
      })),
    );
  ctx.fillStyle = linear(ctx, { x: -4, y: 0 }, { x: 4, y: 0 }, [
    [0, tone(skin, 0.95)],
    [0.45, tone(skin, 0.6)],
    [1, tone(skin, 0.18)],
  ]);
  ctx.fill(stalk);
  ctx.fillStyle = linear(ctx, { x: 0, y: -8 }, { x: 0, y: top }, [
    [0, tone(glass, 0.4, 0)],
    [1, tone(glass, 0.35, 0.85)],
  ]);
  ctx.fill(stalk);
  const ball = new Path2D();
  ball.arc(0, top, BEAD, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, { x: -2.4, y: top - 2.8 }, BEAD * 1.55, [
    [0, tone(glass, 0.86)],
    [0.4, tone(glass, 0.5)],
    [0.8, tone(glass, 0.1)],
    [1, tone(glass, 0.42)],
  ]);
  ctx.fill(ball);
  // Light gathers at its far side, as in a lens.
  wash(
    ctx,
    2.6,
    top + 3.2,
    4,
    3,
    tone(glass, 0.95, 0.75),
    tone(glass, 0.95, 0),
  );
  line(ctx, ball, tone(glass, 0.92, 0.55), 0.9);
  dot(ctx, -2.7, top - 3.1, 2, 1.5, alpha(m.gleam, dim ? 0.35 : 0.95), -0.6);
}
