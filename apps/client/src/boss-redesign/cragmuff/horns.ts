// The amber horns: a tapering ringed tube that leaves the crown, sweeps out
// and down, comes round under the cheek and coils in to its tip. Each view
// turns the coil its own way, so the spiral always reads.
import { alpha, clamp, lerp, tone } from "../kit/color";
import { line, linear, through, type Ctx } from "../kit/brush";
import type { Pt } from "../kit/view";
import { paintFire } from "./fire";
import type { Materials } from "./palette";

/** One horn as a view shows it, from the head's middle. */
export interface Coil {
  /** The middle of the coil. */
  x: number;
  y: number;
  /** Which way "away from the face" is on screen: −1 left, 1 right. */
  away: 1 | -1;
  /** How open the coil is to the viewer: 1 full circle, near 0 edge-on. */
  open: number;
  /** Turned as a whole (radians, against the coil's own way). */
  tilt?: number;
}
export interface HornShape {
  radius: number;
  /** Half the tube's thickness at the root. */
  thick: number;
  turns: number;
  rings: number;
}

const STEPS = 90;
/** How far the coil steps towards the viewer's side as it winds in. */
const LEAD = 0.5;
/** The outline's width. */
const PEN = 2.4;

function centerLine(c: Coil, h: HornShape, grow: number) {
  const out: (Pt & { w: number })[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const s = i / STEPS,
      // From the crown (towards the face), up and away, down, round and in.
      a = lerp(0.32, 0.32 + h.turns * 2 * Math.PI, s) - (c.tilt ?? 0),
      r = h.radius * grow * lerp(1, 0.2, Math.pow(s, 1.05)),
      side = Math.cos(a) * r,
      lead = (1 - c.open) * s * h.radius * LEAD;
    out.push({
      x: c.x - c.away * (side * c.open - lead),
      y: c.y - Math.sin(a) * r,
      w: h.thick * grow * (lerp(1, 0.2, Math.pow(s, 0.85)) + 0.02),
    });
  }
  return out;
}

/** The wall of the tube at a step: from its outer edge to its inner edge. */
function wall(nodes: (Pt & { w: number })[], i: number) {
  const a = nodes[Math.max(0, i - 1)],
    b = nodes[Math.min(STEPS, i + 1)],
    l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
    n = nodes[i],
    nx = -(b.y - a.y) / l,
    ny = (b.x - a.x) / l;
  return {
    p: { x: n.x + nx * n.w, y: n.y + ny * n.w },
    q: { x: n.x - nx * n.w, y: n.y - ny * n.w },
    along: { x: (b.x - a.x) / l, y: (b.y - a.y) / l },
    lit: -nx * 0.55 - ny * 0.83,
  };
}

export function paintHorn(
  ctx: Ctx,
  coil: Coil,
  shape: HornShape,
  m: Materials,
  grow = 1,
  /** How far they have cracked: 0 whole, 2 all over. */
  cracked: 0 | 1 | 2 = 0,
) {
  const nodes = centerLine(coil, shape, grow);
  const edge = m.line;
  // From the tip out to the root would hide the curl: the tip lies on top.
  for (let i = 0; i < STEPS; i++) {
    const a = wall(nodes, i),
      b = wall(nodes, i + 1),
      s = i / STEPS;
    const slab = new Path2D();
    // A little overlap, so no seam shows between slabs.
    const k = 0.9;
    slab.moveTo(a.p.x - a.along.x * k, a.p.y - a.along.y * k);
    slab.lineTo(b.p.x + b.along.x * k, b.p.y + b.along.y * k);
    slab.lineTo(b.q.x + b.along.x * k, b.q.y + b.along.y * k);
    slab.lineTo(a.q.x - a.along.x * k, a.q.y - a.along.y * k);
    slab.closePath();
    const lit = a.lit; // 1: its first edge faces the light, −1: the other
    const heart = lerp(0.5, 0.8, s) + 0.05 * Math.sin(i * 1.7);
    ctx.fillStyle = linear(ctx, a.p, a.q, [
      [0, tone(m.amber, 0.16 + 0.3 * clamp(lit) - 0.1 * clamp(-lit))],
      [0.24, tone(m.amber, heart + 0.26 * clamp(lit) - 0.14 * clamp(-lit))],
      [0.52, tone(m.amber, heart - 0.06)],
      [0.78, tone(m.amber, heart + 0.26 * clamp(-lit) - 0.2 * clamp(lit))],
      [1, tone(m.amber, 0.16 + 0.3 * clamp(-lit) - 0.12 * clamp(lit))],
    ]);
    ctx.fill(slab);
    const wallLine = (p: Pt, q: Pt) => line(ctx, through([p, q]), edge, PEN);
    wallLine(a.p, b.p);
    wallLine(a.q, b.q);
  }
  closeTip(ctx, nodes, edge);
  paintRings(ctx, nodes, shape, m);
  paintShine(ctx, nodes, m);
  if (cracked) paintCracks(ctx, nodes, shape, m, cracked);
}

/**
 * The outline round the tube's end. A coil turned from us winds its tip in
 * over its own amber, where two walls that just stop show as a stray line.
 */
function closeTip(ctx: Ctx, nodes: (Pt & { w: number })[], edge: string) {
  const { p, q, along } = wall(nodes, STEPS),
    end = nodes[STEPS],
    past = end.w * 1.5,
    round = { x: end.x + along.x * past, y: end.y + along.y * past };
  line(ctx, through([p, round, q]), edge, PEN);
}

/** The step each ring sits at: closer together towards the tip, as the horn thins. */
const ringAt = (r: number, { rings }: HornShape) =>
  Math.round((1 - Math.pow(1 - r / rings, 1.35)) * STEPS);
/** Growth rings: a dark groove, and the lit lip of the next ring beside it. */
function paintRings(
  ctx: Ctx,
  nodes: (Pt & { w: number })[],
  shape: HornShape,
  m: Materials,
) {
  for (let r = 1; r < shape.rings; r++) {
    const i = ringAt(r, shape);
    if (i >= STEPS - 3) break;
    const { p, q, along } = wall(nodes, i),
      n = nodes[i],
      bow = n.w * 0.42;
    const ring = (shift: number) =>
      through([
        { x: p.x + along.x * shift, y: p.y + along.y * shift },
        {
          x: n.x + along.x * (bow + shift),
          y: n.y + along.y * (bow + shift),
        },
        { x: q.x + along.x * shift, y: q.y + along.y * shift },
      ]);
    line(ctx, ring(0), tone(m.amber, 0.12, 0.62), Math.max(0.9, n.w * 0.13));
    line(
      ctx,
      ring(n.w * 0.17),
      tone(m.amber, 0.95, 0.5),
      Math.max(0.7, n.w * 0.1),
    );
  }
}
/** Rings of a cracked horn that show no fire yet, so the rest read as cracks. */
const COLD: Record<1 | 2, (ring: number) => boolean> = {
  1: (r) => r % 3 !== 1,
  2: (r) => r % 5 === 3,
};
/** Fire in the grooves between the rings, and in the breaks that join them. */
function paintCracks(
  ctx: Ctx,
  nodes: (Pt & { w: number })[],
  shape: HornShape,
  m: Materials,
  cracked: 1 | 2,
) {
  const [, heat] = m.ember;
  /** A point on the tube: how far across (−1 one wall, 1 the other), bowed as the rings are. */
  const at = (i: number, across: number): Pt => {
    const { p, q, along } = wall(nodes, Math.min(STEPS, Math.max(0, i))),
      n = nodes[Math.min(STEPS, Math.max(0, i))],
      t = 0.5 + across * 0.5,
      bow = n.w * 0.42 * (1 - across * across);
    return {
      x: lerp(p.x, q.x, t) + along.x * bow,
      y: lerp(p.y, q.y, t) + along.y * bow,
    };
  };
  ctx.save();
  // The heat stays on the horn.
  ctx.globalCompositeOperation = "source-atop";
  for (let r = 1; r < shape.rings; r++) {
    const i = ringAt(r, shape);
    if (i >= STEPS - 3) break;
    if (COLD[cracked](r)) continue;
    const wide = 0.45 + 0.55 * (nodes[i].w / shape.thick),
      side = r % 2 ? 1 : -1;
    line(
      ctx,
      through([-1, -0.5, 0, 0.5, 1].map((u) => at(i, u))),
      alpha(heat, 0.32),
      nodes[i].w * 0.95,
    );
    // It opens at one wall and closes before the other.
    paintFire(
      ctx,
      [-1.05, -0.55, -0.1, 0.35, 0.72].map((u, k) =>
        at(i + (k % 2 ? 1 : 0), u * side),
      ),
      wide,
      m.ember,
    );
    // Some break through to the next ring.
    if (r % 3 === 1 || (cracked === 2 && r % 3 === 2))
      paintFire(
        ctx,
        [at(i, 0.1 * side), at(i + 3, 0.3 * side), at(i + 5, 0.02 * side)],
        wide * 0.8,
        m.ember,
      );
  }
  ctx.restore();
}
/** One clean light along the side that faces the sky. */
function paintShine(ctx: Ctx, nodes: (Pt & { w: number })[], m: Materials) {
  const run: Pt[] = [];
  const flush = () => {
    if (run.length > 4) line(ctx, through(run), tone(m.amber, 1, 0.8), 2.6);
    run.length = 0;
  };
  for (let i = 4; i < STEPS * 0.86; i++) {
    const { p, q, lit } = wall(nodes, i);
    if (Math.abs(lit) < 0.6) {
      flush();
      continue;
    }
    const [near, far] = lit > 0 ? [p, q] : [q, p];
    // Only where the outer wall is up: the inner one is in its own shade.
    if (near.y > nodes[i].y) continue;
    run.push({ x: lerp(near.x, far.x, 0.26), y: lerp(near.y, far.y, 0.26) });
  }
  flush();
}
