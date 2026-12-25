// Snoozaku's legs: a stout furry limb from its hip at (0, 0) to a round foot
// with four smooth cream nails, as each view shows it.
import { dot, line, radial, wash, type Ctx } from "../kit/brush";
import { smooth, tone } from "../kit/color";
import { paintFur } from "../kit/fur";
import { paintSolid } from "../kit/solid";
import { VIEWS, add, vec, type Vec } from "../kit/view";
import type { Box } from "./body";
import { LEG_FUR, LEG_WOOL, furOf } from "./coat";
import type { Materials } from "./palette";
import { FAR_LIMB, LIMB } from "./shape";

export const LEG_BOX: Box = [-38, -74, 38, 60];
/** Where its long wool grows: below the elbow, down to the foot. */
const WOOL_BOX: Box = [-38, -3, 38, 26];
/** Where it melts into its root, outline and all: whole from the elbow down. */
export const HIP = { x: 0, y: -46, r: 63, core: 0.5 };
/** The nails, round the front of the foot (degrees from straight ahead). */
const NAILS = [-51, -17, 17, 51].map((deg) => (deg * Math.PI) / 180);

export function paintLeg(ctx: Ctx, view: number, far: boolean, m: Materials) {
  const V = VIEWS[view],
    limb = far ? FAR_LIMB : LIMB,
    coat = furOf(m, {
      shaded: (p) => smooth(-24, -46, p.y) * 0.45 + (far ? 0.8 : 0.1),
    });
  paintSolid(ctx, limb, V, coat);
  paintFur(ctx, limb, V, coat, LEG_FUR, LEG_BOX);
  paintFur(ctx, limb, V, coat, LEG_WOOL, WOOL_BOX);
  paintNails(ctx, view, vec(0, -39, 4), far, m);
}
/** The four nails round the front of a foot whose middle is at `foot`. */
export function paintNails(
  ctx: Ctx,
  view: number,
  foot: Vec,
  far: boolean,
  m: Materials,
) {
  const V = VIEWS[view],
    nails = NAILS.map((a) => {
      const way = vec(Math.sin(a), 0, Math.cos(a)),
        at = V.at(add(foot, vec(way.x * 19.5, 0, way.z * 21)));
      return { ...at, facing: V.turn(way).z, side: V.turn(way).x };
    })
      .filter((n) => n.facing > -0.35)
      .sort((a, b) => a.facing - b.facing);
  for (const n of nails) nail(ctx, n, far, m);
}
function nail(
  ctx: Ctx,
  {
    x,
    y,
    facing,
    side,
  }: { x: number; y: number; facing: number; side: number },
  far: boolean,
  m: Materials,
) {
  const w = 5.6 * (0.62 + 0.38 * Math.max(0, facing)),
    h = 5.9,
    dim = far ? 0.28 : 0;
  wash(
    ctx,
    x,
    y + 1,
    w * 1.5,
    h * 1.35,
    tone(m.fur, 0, 0.5),
    tone(m.fur, 0, 0),
  );
  const shine = { x: x - w * 0.35, y: y - h * 0.4 };
  dot(
    ctx,
    x,
    y,
    w,
    h,
    radial(
      ctx,
      { x, y },
      h * 1.25,
      [
        [0, tone(m.nail, 1 - dim)],
        [0.55, tone(m.nail, 0.72 - dim)],
        [1, tone(m.nail, 0.12)],
      ],
      shine,
    ),
    side * 0.18,
  );
  const edge = new Path2D();
  edge.ellipse(x, y, w, h, side * 0.18, 0, Math.PI * 2);
  line(ctx, edge, tone(m.fur, 0, 0.55), 0.8);
  dot(
    ctx,
    shine.x,
    shine.y,
    w * 0.26,
    h * 0.2,
    tone(m.nail, 1, far ? 0.4 : 0.95),
    -0.5,
  );
}
