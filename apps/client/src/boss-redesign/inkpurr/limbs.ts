// Inkpurr's arms and tail: the curves they follow in the body's own space,
// and the pouring tube that is painted along them.
import type { InkPaw, InkSide } from "./skeleton";
import { alpha, lerp, tone } from "../kit/color";
import {
  bentRibbon,
  dot,
  inside,
  line,
  ribbon,
  through,
  wash,
  type Ctx,
  type Node,
} from "../kit/brush";
import { VIEWS, add, vec, type Pt, type Vec, type View } from "../kit/view";
import { paintRunning } from "./gilt";
import { boundsOf, current, lightEdges, pour } from "./liquid";
import { paintMoon } from "./moon";
import type { Materials } from "./palette";

/** A curve from its root (the origin) by three more points. */
export type Curve = [Vec, Vec, Vec, Vec];
export const along = (c: Curve, t: number): Vec => {
  const u = 1 - t,
    k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  const sum = (axis: keyof Vec) =>
    c.reduce((total, p, i) => total + p[axis] * k[i], 0);
  return vec(sum("x"), sum("y"), sum("z"));
};
const O = vec(0, 0, 0);
/** Each paw pose, for the left arm (x is outward); two drawings that flutter. */
export const ARMS: Record<InkPaw, Curve[]> = {
  // Held up before the chest like a cat about to bat at something.
  rest: [
    [O, vec(18, -10, 14), vec(32, -4, 28), vec(27, 16, 34)],
    [O, vec(18, -11, 14), vec(34, -7, 27), vec(30, 12, 33)],
  ],
  up: [
    [O, vec(24, 4, 2), vec(40, 30, -4), vec(35, 62, -10)],
    [O, vec(25, 2, 2), vec(43, 27, -4), vec(40, 58, -11)],
  ],
  sweep: [
    [O, vec(20, 0, 24), vec(28, 4, 54), vec(28, 8, 88)],
    [O, vec(21, -2, 25), vec(30, 8, 54), vec(27, 5, 90)],
  ],
  point: [
    [O, vec(16, 2, 18), vec(34, 8, 42), vec(52, 14, 64)],
    [O, vec(17, 0, 20), vec(36, 6, 42), vec(54, 12, 62)],
  ],
  wrap: [
    [O, vec(14, -8, 24), vec(4, -14, 48), vec(-22, -10, 54)],
    [O, vec(14, -7, 25), vec(6, -13, 48), vec(-20, -9, 55)],
  ],
  slump: [[O, vec(18, -8, 6), vec(32, -20, 10), vec(42, -26, 12)]],
};
export const armCurve = (pose: InkPaw, side: InkSide, state: number): Curve =>
  ARMS[pose][Math.min(state, ARMS[pose].length - 1)].map((p) =>
    vec(side === "L" ? p.x : -p.x, p.y, p.z),
  ) as Curve;

function tube(c: Curve, view: View, width: (t: number) => number): Node[] {
  return Array.from({ length: 27 }, (_, i) => {
    const t = i / 26,
      p = view.at(along(c, t));
    return { x: p.x, y: p.y, w: width(t) };
  });
}
/**
 * Three-quarters on, the near arm at rest points straight at us and its paw
 * hides it: this one comes round from the flank, its elbow low, to the same
 * paw.
 */
const NEAR_REST: Curve = [
  vec(10, 6, -40),
  vec(22, -14, -22),
  vec(26, -14, 16),
  vec(27, 14, 34),
];
/** In profile, the raised near arm goes up behind the eye, not over it. */
const NEAR_UP: Curve = [
  vec(0, 0, 0),
  vec(24, 4, -20),
  vec(40, 30, -44),
  vec(35, 62, -52),
];
/** The near arm's own curves, by view. */
const NEAR: Record<number, Partial<Record<InkPaw, Curve>>> = {
  1: { rest: NEAR_REST },
  2: { up: NEAR_UP },
};
/** The poses that hold an arm out clear of the body. */
const HELD_OUT: InkPaw[] = ["rest", "point", "sweep"];
interface Arms {
  shoulder: Vec;
}
const shoulderOf = ({ shoulder: s }: Arms, side: InkSide) =>
  vec(side === "L" ? s.x : -s.x, s.y, s.z);
const near = (arms: Arms, view: number, side: InkSide) =>
  VIEWS[view].at(shoulderOf(arms, side)).z >
  VIEWS[view].at(shoulderOf(arms, side === "L" ? "R" : "L")).z;
/** The curve an arm follows in a view. */
export function armIn(
  arms: Arms,
  view: number,
  pose: InkPaw,
  side: InkSide,
  state: number,
): Curve {
  const own = near(arms, view, side) ? NEAR[view]?.[pose] : undefined;
  if (!own) return armCurve(pose, side, state);
  const flip = side === "L" ? 1 : -1;
  return own.map((p) => vec(p.x * flip, p.y - state * 3, p.z)) as Curve;
}
/** How near us an arm is in a view, from the body's middle. */
export const armDepth = (
  arms: Arms,
  view: number,
  pose: InkPaw,
  side: InkSide,
) => {
  const z = VIEWS[view].at(
    add(shoulderOf(arms, side), along(armCurve(pose, side, 0), 0.7)),
  ).z;
  // The far arm held out has the body before its root; so has either from behind.
  const hidden = view === 3 || (view === 1 && !near(arms, view, side)),
    held = HELD_OUT.includes(pose);
  return hidden && held ? Math.min(z, -1) : z;
};
/** Does it come out from behind the body, so that its root needs no hiding? */
export const armBehind = (
  arms: Arms,
  view: number,
  pose: InkPaw,
  side: InkSide,
) => view % 2 === 1 && armDepth(arms, view, pose, side) < 0;

/** A paw's radius. */
export const PAW = 17.5;
export function paintArm(ctx: Ctx, view: View, c: Curve, m: Materials) {
  const nodes = tube(c, view, (t) => lerp(17, 13.5, t)),
    end = nodes[nodes.length - 1],
    before = nodes[nodes.length - 6],
    r = PAW,
    turn = Math.atan2(end.y - before.y, end.x - before.x);
  const arm = ribbon(nodes),
    paw = new Path2D();
  paw.ellipse(end.x, end.y, r * 1.06, r * 0.92, turn, 0, Math.PI * 2);
  const b = boundsOf([
    ...nodes,
    { x: end.x - r, y: end.y - r },
    { x: end.x + r, y: end.y + r },
  ]);
  pour(ctx, arm, b, m);
  lightEdges(ctx, arm, b, m, 1.8);
  pour(ctx, paw, b, m);
  // The paw is one with the arm: its near half has no edge.
  inside(ctx, paw, () => {
    wash(
      ctx,
      end.x - 2,
      end.y - 5,
      r * 1.1,
      r * 0.9,
      tone(m.ink, 0.86, 0.8),
      tone(m.ink, 0.86, 0),
    );
    wash(
      ctx,
      end.x + 2,
      end.y + r * 0.7,
      r,
      r * 0.5,
      alpha(m.deepGlow, 0.5),
      alpha(m.deepGlow, 0),
    );
  });
  ctx.lineCap = "round";
  for (const [from, to, color] of [
    [-1.9, -0.3, m.cool],
    [-0.2, 1.9, m.warm],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(end.x, end.y, r * 0.97, r * 0.83, turn, from, to);
    ctx.strokeStyle = alpha(color, 0.9);
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Two short lines part the toes.
  for (const off of [-0.44, 0.44]) {
    const a = turn + off,
      p = (k: number): Pt => ({
        x: end.x + Math.cos(a) * r * k,
        y: end.y + Math.sin(a) * r * k,
      });
    line(ctx, through([p(0.56), p(0.76), p(0.98)]), alpha(m.dark, 0.7), 1.9);
  }
  dot(
    ctx,
    end.x - r * 0.36,
    end.y - r * 0.46,
    5,
    2.7,
    alpha(m.gloss, 0.95),
    -0.5,
  );
}

export interface TailShape {
  /** Its root on the body, and its curve from there. */
  root: Vec;
  curve: Curve;
  /** Half its thickness at the root and at the tip. */
  thick: [number, number];
  moon: number;
}
/** Where ink gathers under the tail, from its root. */
export function underTail(view: View, t: TailShape): Pt {
  const low = tailNodes(view, t)[9];
  return { x: low.x, y: low.y + low.w * 0.86 };
}
export const tailNodes = (view: View, t: TailShape) =>
  tube(t.curve, view, (s) => lerp(t.thick[0], t.thick[1], Math.pow(s, 0.75)));
/** Where along the tail gold starts to show, and where it has filled it. */
const TAIL_GOLD: [number, number] = [0.05, 0.6];
export function paintTail(ctx: Ctx, view: View, t: TailShape, m: Materials) {
  const nodes = tailNodes(view, t),
    end = nodes[nodes.length - 1];
  paintRunning(ctx, nodes, TAIL_GOLD, m, (m) => pourTail(ctx, nodes, t, m));
  ctx.save();
  ctx.translate(end.x, end.y);
  ctx.scale(t.moon, t.moon);
  paintMoon(ctx, m);
  ctx.restore();
}
function pourTail(ctx: Ctx, nodes: Node[], t: TailShape, m: Materials) {
  const shape = bentRibbon(nodes),
    b = boundsOf(nodes);
  pour(ctx, shape, b, m);
  inside(ctx, shape, () => {
    const lane = (off: number, from: number, to: number) =>
      nodes.slice(from, to).map((n, i, list) => {
        const q = list[Math.min(list.length - 1, i + 1)],
          p = list[Math.max(0, i - 1)],
          l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        return {
          x: n.x - ((q.y - p.y) / l) * n.w * off,
          y: n.y + ((q.x - p.x) / l) * n.w * off,
        };
      });
    current(ctx, lane(0.42, 2, 25), t.thick[0] * 0.3, m);
    current(ctx, lane(-0.36, 4, 27), t.thick[0] * 0.2, m, 0.85);
    current(ctx, lane(0.02, 9, 22), t.thick[0] * 0.12, m, 0.7);
  });
  lightEdges(ctx, shape, b, m, 2);
}
