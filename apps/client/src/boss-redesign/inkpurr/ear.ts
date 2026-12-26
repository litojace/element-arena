// Inkpurr's ears: each a cup of ink cut open down one side, as a cat's, its
// opening turned forward and out. So a turned head shows the near ear's
// opening whole, the far one's as a sliver, and from behind only their backs.
import { alpha, clamp, lerp, smooth, tone } from "../kit/color";
import {
  inside,
  line,
  linear,
  ribbon,
  through,
  wash,
  type Ctx,
} from "../kit/brush";
import {
  DEG,
  VIEWS,
  add,
  vec,
  type Pt,
  type Vec,
  type View,
} from "../kit/view";
import { boundsOf, lightEdges, pour } from "./liquid";
import type { Materials } from "./palette";
import type { InkSide } from "./skeleton";

export interface EarShape {
  root: Vec;
  /** From its root. */
  tip: Vec;
  half: number;
}

/** How far out from straight ahead it opens. */
const OPENS = 35 * DEG;
/** How far its wall comes round each side of its back. */
const WALL = 100 * DEG;
/** How deep the cup is, against half its width. */
const DEPTH = 1.05;
/** It goes on this far below its root, inside the head. */
const FOOT = -0.24;
const STEPS = 18;
/** The far ear is drawn this much smaller. */
const FAR = 0.92;

/** In profile the far ear stands this far ahead of the near one. */
const AHEAD = 17;

export const mirrorX = (p: Vec): Vec => vec(-p.x, p.y, p.z);
const onSide = (p: Vec, side: InkSide) => (side === "L" ? p : mirrorX(p));
/** An ear is on the far side of the skull, which then stands before its foot. */
export const farEar = (view: number, side: InkSide) =>
  side === "L" && view >= 1 && view <= 3;

/** Its tip on screen from its root, standing up. */
export function earTip(ear: EarShape, view: number, side: InkSide): Pt {
  const p = VIEWS[view].at(onSide(ear.tip, side));
  return { x: p.x, y: p.y };
}
/**
 * Where it stands in a view. Both keep one height as the head turns, and in
 * profile the far one shows a little ahead of the near one, not over it.
 */
export function earRoot(ear: EarShape, view: number, side: InkSide): Pt {
  const V = VIEWS[view],
    { x, y } = V.at(onSide(ear.root, side)),
    level = V.at(vec(0, ear.root.y, 0)).y,
    turned = Math.sin(V.yaw);
  return {
    x: x + (farEar(view, side) ? AHEAD * turned : 0),
    y: lerp(y, level, turned) + (farEar(view, side) ? 3 * turned : 0),
  };
}
/**
 * How it lies back when he is cross: down behind him and out to its own side.
 * Across the screen that is a turn; towards us or away, it gets shorter.
 */
export function earLaid(view: number, side: InkSide) {
  const V = VIEWS[view],
    fall = V.turn(onSide(vec(0.62, 0, -0.55), side));
  return { turn: fall.x, short: 1 - Math.cos(fall.z) };
}

/** The cup in a view: its outline, and its opening's two rims, root to tip. */
function cup(V: View, side: InkSide, ear: EarShape) {
  const ahead = onSide(vec(Math.sin(OPENS), 0, Math.cos(OPENS)), side),
    across = onSide(vec(Math.cos(OPENS), 0, -Math.sin(OPENS)), side),
    tip = onSide(ear.tip, side);
  const on = (t: number, round: number) => {
    const r = ear.half * (1 - clamp(t)) ** 0.8 * (1 + 0.35 * clamp(t));
    return V.at(
      add(
        add(vec(tip.x * t, tip.y * t, tip.z * t), across, r * Math.sin(round)),
        ahead,
        -DEPTH * r * Math.cos(round),
      ),
    );
  };
  const up = Array.from({ length: STEPS }, (_, i) =>
    lerp(FOOT, 1, i / (STEPS - 1)),
  );
  const rings = up.map((t) =>
    Array.from({ length: 21 }, (_, i) => on(t, lerp(-WALL, WALL, i / 20))),
  );
  const most = (sign: 1 | -1) =>
    rings.map((ring) =>
      ring.reduce((a, b) => (sign * b.x > sign * a.x ? b : a)),
    );
  return {
    outline: [...most(-1), ...most(1).reverse()],
    rims: [-WALL, WALL].map((round) => (t: number) => on(t, round)),
    /** How squarely the opening faces us. */
    open: V.turn(ahead).z,
  };
}
function closed(points: Pt[]) {
  const p = new Path2D();
  points.forEach(({ x, y }, i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  p.closePath();
  return p;
}
/** The soft lilac inside, dark at its depth, with hairs up it. */
function paintLining(
  ctx: Ctx,
  [a, b]: ((t: number) => Pt)[],
  open: number,
  m: Materials,
) {
  /** Up the opening, and across it from one rim, 0, to the other, 1. */
  const at = (t: number, u: number) => {
    const p = a(t),
      q = b(t);
    return { x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u) };
  };
  const nodes = Array.from({ length: 14 }, (_, i) => {
      const t = lerp(-0.16, 0.86, i / 13),
        p = a(t),
        q = b(t);
      return {
        ...at(t, 0.5),
        w: Math.max(0.4, Math.hypot(q.x - p.x, q.y - p.y) * 0.33),
      };
    }),
    lining = ribbon(nodes),
    top = nodes[nodes.length - 1];
  ctx.fillStyle = linear(ctx, top, nodes[0], [
    [0, tone(m.ear, 0.9)],
    [0.5, tone(m.ear, 0.6)],
    [1, tone(m.ear, 0.1)],
  ]);
  ctx.fill(lining);
  if (open > 0.4)
    inside(ctx, lining, () => {
      for (const u of [0.3, 0.52, 0.74])
        line(
          ctx,
          through([at(-0.05, u), at(0.28, lerp(0.5, u, 0.8)), at(0.6, 0.5)]),
          tone(m.ear, 1, 0.5),
          1.6,
        );
    });
}
/** One ear as a view shows it; (0, 0) is the middle of its root. */
export function paintEar(
  ctx: Ctx,
  view: number,
  side: InkSide,
  ear: EarShape,
  m: Materials,
) {
  const { outline, rims, open } = cup(VIEWS[view], side, ear),
    shape = closed(outline),
    b = boundsOf(outline),
    size = farEar(view, side) ? FAR : 1;
  ctx.save();
  ctx.scale(size, size);
  pour(ctx, shape, b, m);
  // Its back is round: lighter down the middle of what shows of it.
  inside(ctx, shape, () =>
    wash(
      ctx,
      (b.x0 + b.x1) / 2,
      b.y0 * 0.45,
      (b.x1 - b.x0) * 0.26,
      -b.y0 * 0.55,
      alpha(m.flow, 0.5 * (1 - smooth(0, 0.5, open))),
      alpha(m.flow, 0),
    ),
  );
  if (open > 0.08) paintLining(ctx, rims, open, m);
  lightEdges(ctx, shape, b, m, 1.7);
  ctx.restore();
}
