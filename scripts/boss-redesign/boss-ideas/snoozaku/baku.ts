// The dream-eater both of Snoozaku's ideas share: a trunk with a rosy end,
// round ears, soft paws without a thumb, and a face fast asleep.
import {
  dot,
  line,
  type Ctx,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import { DREAM } from "../../../../apps/client/src/boss-redesign/snoozaku/palette";
import {
  vec,
  type Pt,
  type Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import { stroke } from "../marks";
import { blend, fur, plain, smooth, type Rgb } from "../materials";
import type { Lit, Part } from "../scene";
import {
  ball,
  curve,
  flow,
  limb,
  near,
  star,
  tube,
  type Field,
} from "../shapes";

export const INK: Rgb = [44, 28, 94];
export const GOLD_INK: Rgb = [96, 48, 20];
export const coat = fur(DREAM.fur, () => vec(0, -0.93, 0.36), 0.06),
  rosy = plain({ ramp: DREAM.rose, sheen: 0.3, wet: 0.25 }),
  cream = plain({ ramp: DREAM.cream, sheen: 0.25, rim: 0.2, grain: 0.03 }),
  gold = plain({
    ramp: DREAM.gold,
    sheen: 0.55,
    wet: 0.9,
    rim: 0.35,
    sky: "#fff0c0",
  }),
  nail = plain({ ramp: DREAM.nail, sheen: 0.5, wet: 0.5 });

/** Where along it the creases run: not at its root, nor on its soft end. */
const creased = (way: number) =>
  smooth(0.12, 0.3, way) * smooth(0.82, 0.7, way);
/** Its trunk, ringed with soft creases, rosy where it breathes. */
export function trunk(points: (Vec & { r: number })[], tip: Vec): Part[] {
  const path = tube(curve(points, 9)),
    end = points[points.length - 1],
    reach = Math.max(
      ...points.map((p) => Math.hypot(p.x - end.x, p.y - end.y, p.z - end.z)),
    );
  return [
    {
      name: "trunk",
      field: near(vec(end.x, end.y, end.z), reach + 26, (x, y, z) => {
        const d = path.field(x, y, z);
        if (d > 5) return d - 1;
        const w = path.place(vec(x, y, z)).way;
        return d - 0.7 * Math.sin(w * 46) * creased(w);
      }),
      paint: (h) => {
        const w = path.place(h.p).way,
          crease = smooth(-0.55, -1, Math.sin(w * 46)) * creased(w);
        return blend(coat(h, -0.11 * crease), rosy(h), smooth(0.84, 0.93, w));
      },
      ink: INK,
      fold: 7,
      feel: 1,
    },
    {
      name: "trunk",
      field: near(tip, 20, ball(tip, vec(end.r * 1.08, end.r, end.r * 0.96))),
      paint: (h) => rosy(h, 0.04),
      ink: INK,
    },
  ];
}
/** A round ear on the side of its head, rosy inside. */
export const ear = (at: Vec, r: number, side: number): Part => {
  const cup: Field = (x, y, z) => {
    const shell = ball(at, vec(r, r * 1.04, r * 0.5))(x, y, z),
      hollow = ball(
        vec(at.x - 1.5 * side, at.y - 1, at.z + r * 0.52),
        vec(r * 0.66, r * 0.7, r * 0.36),
      )(x, y, z);
    return Math.max(shell, -hollow);
  };
  return {
    name: `ear${side}`,
    field: near(at, r + 6, cup),
    paint: (h) => {
      const away = Math.hypot(h.p.x - at.x + 1.5 * side, h.p.y - at.y + 1) / r,
        inner = smooth(0.74, 0.6, away) * smooth(-0.2, 0.3, h.seen.z);
      return blend(coat(h), rosy(h, 0.05), inner);
    },
    ink: INK,
  };
};
/** A mitten of a paw with three pale nails and no thumb. */
export function paw(
  name: string,
  from: Vec,
  to: Vec,
  /** The way its nails point. */
  out: Vec,
  k = 1,
): Part[] {
  const l = Math.hypot(out.x, out.y) || 1,
    across = vec(-out.y / l, out.x / l, 0),
    claw = (i: number) =>
      vec(
        to.x + (out.x * 13 + across.x * i * 7.6) * k,
        to.y + (out.y * 13 + across.y * i * 7.6) * k,
        to.z + (out.z * 13 + 5) * k,
      ),
    middle = vec((from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2),
    reach = Math.hypot(from.x - to.x, from.y - to.y, from.z - to.z) / 2;
  return [
    {
      name,
      field: near(
        middle,
        reach + 24 * k,
        flow([
          [limb(from, to, 17 * k, 14.5 * k), 0.1],
          [
            ball(
              vec(to.x + out.x * 4 * k, to.y + out.y * 4 * k, to.z + 2),
              vec(17 * k, 16 * k, 14 * k),
            ),
            6,
          ],
        ]),
      ),
      paint: (h) => coat(h),
      ink: INK,
    },
    ...[-1, 0, 1].map((i): Part => ({
      name: `${name}nail${i}`,
      field: near(claw(i), 10, ball(claw(i), vec(4.8 * k, 5.2 * k, 5 * k))),
      paint: (h: Lit) => nail(h, 0.1),
      ink: INK,
    })),
  ];
}
/** A pillowed gold star: its middle, size, and how it is turned. */
export const goldStar = (name: string, field: Field, lift = 0): Part => ({
  name,
  field,
  paint: (h) => gold(h, 0.06 + lift),
  ink: GOLD_INK,
  feel: 0.9,
});
export { star };

/** The two holes in the end of its trunk, which is turned by `turn`. */
export function nostrils(ctx: Ctx, at: Pt, turn: number) {
  for (const side of [-1, 1])
    dot(
      ctx,
      at.x + side * 3.9 * Math.cos(turn),
      at.y + side * 3.9 * Math.sin(turn),
      1.9,
      2.7,
      "#7a2f62",
      turn,
    );
}
/** Fast asleep: a soft round lid line, and three short lashes under it. */
export function asleep(
  ctx: Ctx,
  at: (x: number, y: number) => Pt,
  side: number,
) {
  const on = (x: number, y: number) => at(x * side, y),
    lid = new Path2D(),
    [a, b, c] = [on(-16, 6), on(0, -13), on(16, 6)];
  lid.moveTo(a.x, a.y);
  lid.quadraticCurveTo(b.x, b.y, c.x, c.y);
  line(ctx, lid, DREAM.dark, 5);
  for (const [x, y, dx, dy] of [
    [13, 1, 7, -3],
    [7, -3, 5, -6.5],
    [0, -4.4, 1, -7.5],
  ]) {
    const p = new Path2D(),
      from = on(x, y),
      to = on(x + dx, y + dy);
    p.moveTo(from.x, from.y);
    p.lineTo(to.x, to.y);
    line(ctx, p, DREAM.dark, 3);
  }
}
/** One eye shut in a deep sleep: a heavy lash line, and its lashes. */
export function shutEye(ctx: Ctx, at: Pt, side: number, k = 1) {
  const on = (x: number, y: number) => ({
    x: at.x + x * side * k,
    y: at.y + y * k,
  });
  stroke(ctx, [on(-13, -1), on(0, 12.5), on(14, -3)], 4 * k, DREAM.dark, 0.55);
  for (const [x, y, dx, dy, w] of [
    [13, -2, 7.5, 1.2, 2.5],
    [9.6, 2.4, 6.6, 5, 2.3],
    [4.4, 5, 3.4, 6.4, 2],
  ])
    stroke(
      ctx,
      [on(x, y), on(x + dx * 0.6, y + dy * 0.35), on(x + dx, y + dy)],
      w * k,
      DREAM.dark,
      0.25,
    );
  // The lid's fold above it.
  stroke(
    ctx,
    [on(-11, -9), on(1, -15.5), on(13, -10)],
    1.5 * k,
    "rgba(59,37,96,0.55)",
  );
}
