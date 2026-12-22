// The Ascendant's crown: a ring of dark metal round the top of its head, set
// with pearls of light, and branches of coral growing out of it. Painted as
// two halves, so that the head stands between the far one and the near one.
import {
  dot,
  line,
  linear,
  ribbon,
  through,
  wash,
  type Ctx,
} from "../kit/brush";
import { alpha, tone } from "../kit/color";
import { DEG, add, unit, vec, type Vec } from "../kit/view";
import type { Materials } from "./palette";
import { skinAlong } from "./place";
import { HEAD_VIEWS } from "./shape";

const RING = 39 * DEG,
  LEAN = -10 * DEG;
/** The point of the ring `t` of the way round it, 0 at the front, 0.25 on its left. */
function onRing(t: number) {
  const a = t * Math.PI * 2,
    [x, y, z] = [
      Math.sin(a) * Math.sin(RING),
      Math.cos(RING),
      Math.cos(a) * Math.sin(RING),
    ];
  return skinAlong(
    unit(
      vec(
        x,
        y * Math.cos(LEAN) - z * Math.sin(LEAN),
        y * Math.sin(LEAN) + z * Math.cos(LEAN),
      ),
    ),
  );
}
const LINKS = 48;
const BAND = Array.from({ length: LINKS }, (_, i) => onRing(i / LINKS));
/** Each branch: where on the ring, and how tall. */
const BRANCHES: [t: number, tall: number][] = [
  [0, 33],
  [0.13, 25],
  [0.87, 25],
  [0.28, 28],
  [0.72, 28],
  [0.43, 22],
  [0.57, 22],
];
const PEARLS = [0.065, 0.2, 0.355, 0.5, 0.645, 0.8, 0.935];

export function paintCrown(
  ctx: Ctx,
  view: number,
  front: boolean,
  m: Materials,
) {
  const V = HEAD_VIEWS[view],
    ours = (n: Vec) => V.turn(n).z >= 0 === front;
  ctx.lineCap = ctx.lineJoin = "round";
  for (let i = 0; i < LINKS; i++) {
    const [a, b] = [BAND[i], BAND[(i + 1) % LINKS]];
    if (!ours(a.n)) continue;
    const [p, q] = [a, b].map(({ p, n }) => V.at(add(p, n, 2.2))),
      link = new Path2D();
    link.moveTo(p.x, p.y);
    link.lineTo(q.x, q.y);
    line(ctx, link, m.line, 8.4);
  }
  for (let i = 0; i < LINKS; i++) {
    const [a, b] = [BAND[i], BAND[(i + 1) % LINKS]];
    if (!ours(a.n)) continue;
    const [p, q] = [a, b].map(({ p, n }) => V.at(add(p, n, 2.2))),
      link = new Path2D();
    link.moveTo(p.x, p.y);
    link.lineTo(q.x, q.y);
    line(ctx, link, tone(m.coral, 0.12), 5.6);
    link.moveTo(p.x, p.y - 1.5);
    link.lineTo(q.x, q.y - 1.5);
    line(ctx, link, tone(m.coral, 0.55, 0.9), 1.3);
  }
  for (const [t, tall] of BRANCHES) {
    const root = onRing(t);
    if (ours(root.n)) branch(ctx, V, root, tall, m);
  }
  for (const t of PEARLS) {
    const { p, n } = onRing(t);
    if (!ours(n)) continue;
    const { x, y } = V.at(add(p, n, 4));
    wash(ctx, x, y, 10, 10, alpha(m.glow, 0.6), alpha(m.glow, 0));
    dot(ctx, x, y, 4.4, 4.4, m.line);
    dot(ctx, x, y, 3.5, 3.5, m.glow);
    dot(ctx, x - 1, y - 1.1, 1.5, 1.3, m.gleam);
  }
}
/** Coral: a stem that forks twice, each end a point of light. */
function branch(
  ctx: Ctx,
  V: (typeof HEAD_VIEWS)[number],
  { p, n }: { p: Vec; n: Vec },
  tall: number,
  m: Materials,
) {
  const up = unit(vec(n.x * 0.5, n.y * 0.4 + 0.9, n.z * 0.5)),
    out = unit(vec(up.y * Math.sign(n.x || 1), -Math.abs(up.x), 0)),
    at = (s: number, side: number) =>
      V.at(add(add(p, up, tall * s), out, tall * side));
  const limbs = [
    {
      way: [at(-0.05, 0), at(0.4, 0.03), at(0.72, -0.04), at(1.04, 0.02)],
      w: 4,
    },
    { way: [at(0.36, 0.02), at(0.5, 0.2), at(0.78, 0.31)], w: 2.9 },
    { way: [at(0.5, 0), at(0.64, -0.17), at(0.9, -0.25)], w: 2.6 },
  ].map(({ way, w }) => ({
    way,
    shape: ribbon(
      way.map((q, i) => ({
        ...q,
        w: w * (1 - (i / (way.length - 1)) * 0.5),
      })),
    ),
  }));
  for (const { shape } of limbs) line(ctx, shape, m.line, 3.4);
  const [low, high] = [at(0, 0), at(1, 0)];
  for (const { shape, way } of limbs) {
    ctx.fillStyle = linear(ctx, low, high, [
      [0, tone(m.coral, 0.1)],
      [0.55, tone(m.coral, 0.4)],
      [1, tone(m.coral, 0.85)],
    ]);
    ctx.fill(shape);
    line(
      ctx,
      through(way.map((q) => ({ x: q.x - 0.8, y: q.y }))),
      tone(m.coral, 0.85, 0.55),
      0.9,
    );
  }
  for (const { way } of limbs) {
    const tip = way[way.length - 1];
    wash(ctx, tip.x, tip.y, 7, 7, alpha(m.glow, 0.7), alpha(m.glow, 0));
    dot(ctx, tip.x, tip.y, 2.3, 2.3, m.gleam);
  }
}
