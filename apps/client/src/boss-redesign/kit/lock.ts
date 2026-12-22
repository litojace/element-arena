// One lock of thick hair or wool: a plump clump that follows a curve and
// hooks at its tip, with the strands drawn along it.
import { alpha, clamp, lerp, tone, type Ramp } from "./color";
import { line, linear, ribbon, through, type Ctx, type Node } from "./brush";
import type { Pt } from "./view";

export interface Lock {
  /** Its root, the way it hangs (screen radians, 0 right, π/2 down). */
  at: Pt;
  angle: number;
  length: number;
  width: number;
  /** How far the tip hooks round, and to which side (−1..1). */
  curl: number;
  /** 0 deep shade, 1 full light. */
  light: number;
  /** Strands drawn inside (0 for a small one). */
  strands?: number;
  /** Its tip winds up into a round curl. */
  whorl?: boolean;
}

const STEPS = 18;
/** Half-width along the lock, as a share of its width: plump, then a point. */
const girth = (t: number) =>
  t < 0.42
    ? 0.5 * Math.pow(Math.sin((t / 0.42) * (Math.PI / 2)), 0.55)
    : 0.5 * Math.pow(Math.cos(((t - 0.42) / 0.58) * (Math.PI / 2)), 0.9);

/** The lock's middle line: straight at the root, turning more and more. */
function spine({ at, angle, length, width, curl }: Lock): Node[] {
  const nodes: Node[] = [];
  let { x, y } = at;
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    nodes.push({ x, y, w: girth(t) * width });
    const a = angle - curl * 0.55 + curl * 3.5 * Math.pow(t, 2);
    x += (Math.cos(a) * length) / STEPS;
    y += (Math.sin(a) * length) / STEPS;
  }
  return nodes;
}
/** A line that keeps its place across the lock (−1 one edge, 1 the other). */
function strand(nodes: Node[], across: number, from: number, to: number) {
  const points: Pt[] = [];
  const last = nodes.length - 1;
  for (let i = Math.round(from * last); i <= Math.round(to * last); i++) {
    const a = nodes[Math.max(0, i - 1)],
      b = nodes[Math.min(last, i + 1)],
      l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
      off = across * nodes[i].w;
    points.push({
      x: nodes[i].x - ((b.y - a.y) / l) * off,
      y: nodes[i].y + ((b.x - a.x) / l) * off,
    });
  }
  return through(points);
}

export function paintLock(
  ctx: Ctx,
  lock: Lock,
  ramp: Ramp,
  shade: string,
  crease = 1.3,
) {
  const nodes = spine(lock),
    shape = ribbon(nodes),
    { at, width, light } = lock,
    middle = nodes[Math.round(STEPS * 0.45)];
  // What it casts on the locks under it: close and dark, then wide and soft.
  for (const [off, dark] of [
    [0.17, 0.2],
    [0.09, 0.42],
  ]) {
    ctx.save();
    ctx.translate(width * off * 0.45, width * off);
    ctx.fillStyle = alpha(shade, dark);
    ctx.fill(shape);
    ctx.restore();
  }
  // Lit from the upper left, turning into shade across it.
  const r = Math.max(width, lock.length) * 0.56,
    cx = (at.x + middle.x) / 2 + (middle.x - at.x) * 0.3,
    cy = (at.y + middle.y) / 2 + (middle.y - at.y) * 0.3;
  ctx.fillStyle = linear(
    ctx,
    { x: cx - r * 0.55, y: cy - r * 0.8 },
    { x: cx + r * 0.5, y: cy + r * 0.85 },
    [
      [0, tone(ramp, light + 0.3)],
      [0.36, tone(ramp, light + 0.1)],
      [0.72, tone(ramp, light - 0.14)],
      [1, tone(ramp, light - 0.42)],
    ],
  );
  ctx.fill(shape);
  line(ctx, shape, tone(ramp, light - 0.42, 0.6), crease);
  const strands = lock.strands ?? 3;
  for (let i = 0; i < strands; i++) {
    const across = lerp(-0.62, 0.62, strands > 1 ? i / (strands - 1) : 0.5);
    line(
      ctx,
      strand(nodes, across, 0.1 + 0.08 * (i % 2), 0.82),
      tone(ramp, light - 0.26, 0.55),
      crease * 0.75,
    );
    line(
      ctx,
      strand(nodes, across - 0.16, 0.16, 0.6),
      tone(ramp, clamp(light + 0.34), 0.6),
      crease * 0.85,
    );
  }
  if (lock.whorl) paintWhorl(ctx, nodes, lock, ramp, shade, crease);
}

/** A dark edge round a lock's free end, laid under it where it stands clear. */
export function paintLockRim(
  ctx: Ctx,
  lock: Lock,
  color: string,
  width: number,
) {
  const nodes = spine(lock);
  line(ctx, ribbon(nodes.slice(Math.round(STEPS * 0.4))), color, width * 2);
}

/** The tip wound up on itself: a round curl with its spiral. */
function paintWhorl(
  ctx: Ctx,
  nodes: Node[],
  { width, curl, light }: Lock,
  ramp: Ramp,
  shade: string,
  crease: number,
) {
  const at = nodes[Math.round(STEPS * 0.66)],
    r = width * 0.3,
    way = Math.sign(curl) || 1,
    from = Math.atan2(at.y - nodes[0].y, at.x - nodes[0].x) - way * 1.9;
  const round = new Path2D();
  round.arc(at.x, at.y, r, 0, Math.PI * 2);
  ctx.save();
  ctx.translate(r * 0.12, r * 0.24);
  ctx.fillStyle = alpha(shade, 0.4);
  ctx.fill(round);
  ctx.restore();
  ctx.fillStyle = linear(
    ctx,
    { x: at.x - r * 0.6, y: at.y - r * 0.8 },
    { x: at.x + r * 0.6, y: at.y + r * 0.85 },
    [
      [0, tone(ramp, light + 0.3)],
      [0.5, tone(ramp, light + 0.06)],
      [1, tone(ramp, light - 0.3)],
    ],
  );
  ctx.fill(round);
  const spiral = (grow: number) => {
    const points: Pt[] = [];
    for (let i = 0; i <= 26; i++) {
      const t = i / 26,
        a = from + way * t * Math.PI * 3.1,
        d = r * grow * (1 - 0.86 * t);
      points.push({ x: at.x + Math.cos(a) * d, y: at.y + Math.sin(a) * d });
    }
    return through(points);
  };
  line(ctx, spiral(1), tone(ramp, light - 0.4, 0.8), crease * 1.05);
  line(ctx, spiral(0.8), tone(ramp, light + 0.36, 0.65), crease);
}
