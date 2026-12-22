/** What lies about on the airship's deck (chapter 4, panels 1 and 2). */
import { css, ink, type Ctx } from "./brush";
import { duskShade, solid } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";
import { scaleAt, seen, type Point3, type View } from "./heights-view";

/** A crate: its left front foot, width, height and depth, in metres. */
export interface Crate {
  across: number;
  away: number;
  w: number;
  h: number;
  deep: number;
}
/** The middle of its lid, where a sleeper's feet go (picture units). */
export const crateLid = (view: View, k: Crate) =>
  seen(view, [k.across + k.w / 2, k.h, k.away + k.deep * 0.45]);

/** A crate of boards: its lid, its front and the side the eye sees. */
export function crate(
  c: Ctx,
  view: View,
  { across: x0, away: z0, w, h, deep }: Crate,
  light: HeightsLight,
) {
  const x1 = x0 + w,
    z1 = z0 + deep;
  const face = (...pts: Point3[]) => pts.map((p) => seen(view, p));
  const [lx, ly] = seen(view, [x0 + w / 2, 0, z0]);
  const m = scaleAt(view, z0);
  duskShade(c, (s) => {
    s.beginPath();
    s.ellipse(
      lx - light.side * 0.3 * m,
      ly - 0.05 * m,
      w * 0.66 * m,
      0.09 * m,
      0,
      0,
      Math.PI * 2,
    );
    s.fill();
  });
  const boards = { grain: 0.9, round: 0.5, line: 2.6 };
  solid(
    c,
    face([x0, h, z0], [x0, h, z1], [x1, h, z1], [x1, h, z0]),
    HEIGHTS.woodLit,
    light,
    { ...boards, line: 2.4, seed: 31, wood: 0 },
  );
  solid(
    c,
    face([x1, h, z0], [x1, h, z1], [x1, 0, z1], [x1, 0, z0]),
    HEIGHTS.woodDeep,
    light,
    { ...boards, seed: 32, wood: 0 },
  );
  const seams = (p: Ctx) => {
    for (let k = 1; k < 4; k++) {
      const up = (h * k) / 4;
      p.beginPath();
      p.moveTo(...seen(view, [x0, up, z0]));
      p.lineTo(...seen(view, [x1, up, z0]));
      ink(p, 2, 0.6);
    }
  };
  solid(
    c,
    face([x0, h, z0], [x1, h, z0], [x1, 0, z0], [x0, 0, z0]),
    HEIGHTS.wood,
    light,
    { ...boards, seed: 33, wood: 0, pattern: seams },
  );
  const e = 0.1;
  const batten = (
    a: readonly [number, number],
    b: readonly [number, number],
    seed: number,
    upright: boolean,
  ) =>
    solid(
      c,
      face(
        [a[0], b[1], z0],
        [b[0], b[1], z0],
        [b[0], a[1], z0],
        [a[0], a[1], z0],
      ),
      HEIGHTS.woodLit,
      light,
      {
        line: 2.2,
        round: 0.4,
        grain: 0.8,
        seed,
        wood: upright ? "upright" : 0,
      },
    );
  batten([x0, h - e], [x1, h], 41, false);
  batten([x0, 0], [x1, e], 42, false);
  batten([x0, 0], [x0 + e, h], 43, true);
  batten([x1 - e, 0], [x1, h], 44, true);
  for (const nx of [x0 + e / 2, x1 - e / 2])
    for (const up of [e / 2, h - e / 2]) {
      const [x, y] = seen(view, [nx, up, z0]);
      c.beginPath();
      c.arc(x, y, 2.6, 0, Math.PI * 2);
      c.fillStyle = css(HEIGHTS.woodDeep);
      c.fill();
    }
}
