// The fleece: rows of curled locks laid over the body from the belly up, so
// each row covers the roots of the one under it. The same locks are seen
// from every side.
import { clamp, lerp, seeded, tone, type Ramp } from "../kit/color";
import { blob, type Ctx } from "../kit/brush";
import { paintLock, type Lock } from "../kit/lock";
import { add, unit, vec, type Pt, type Vec, type View } from "../kit/view";
import type { Materials } from "./palette";
import type { Tilt } from "./rear";

export interface Coat {
  center: Vec;
  /** Half-width, half-height, half-length. */
  size: Vec;
  /** Size of a lock at the flank. */
  lock: number;
  rows: number;
  /** Locks swept towards the tail (0 hang straight down). */
  sweep: number;
  /** Bends the plain ellipsoid into the boss's own form. */
  form?(p: Vec, n: Vec): Vec;
  /** How long a lock is for its width (1: as wide as a curl). */
  long?: number;
  /** Its wool at a height, if not the same all over. */
  wool?(p: Vec): Ramp;
  seed: number;
}
interface Placed {
  p: Vec;
  n: Vec;
  hang: Vec;
  row: number;
  size: number;
  curl: number;
  whorl: boolean;
}

const tangent = (d: Vec, n: Vec) =>
  add(d, n, -(d.x * n.x + d.y * n.y + d.z * n.z));

/** Every lock of a coat, in body space. */
export function layCoat(coat: Coat): Placed[] {
  const random = seeded(coat.seed),
    { center, size } = coat,
    out: Placed[] = [];
  for (let row = 0; row < coat.rows; row++) {
    const up = lerp(-0.92, 1.42, row / (coat.rows - 1)),
      ring = Math.cos(up),
      around = Math.max(
        1,
        Math.round((ring * Math.PI * (size.x + size.z)) / (coat.lock * 0.74)),
      );
    for (let i = 0; i < around; i++) {
      const a =
        ((i + (row % 2) * 0.5 + (random() - 0.5) * 0.3) / around) * 2 * Math.PI;
      const d = vec(Math.sin(a) * ring, Math.sin(up), Math.cos(a) * ring);
      let p = vec(
        center.x + d.x * size.x,
        center.y + d.y * size.y,
        center.z + d.z * size.z,
      );
      const n = unit(vec(d.x / size.x, d.y / size.y, d.z / size.z));
      if (coat.form) p = coat.form(p, n);
      const stray = (random() - 0.5) * 1.1;
      const hang = unit(
        tangent(
          vec(d.x * 0.35 + stray * d.z, -1, -coat.sweep - stray * d.x),
          n,
        ),
      );
      out.push({
        p,
        n,
        hang,
        row,
        size:
          coat.lock *
          lerp(0.9, 1.14, random()) *
          lerp(1.06, 0.86, row / coat.rows),
        curl:
          (d.x >= 0 ? -1 : 1) *
          (random() < 0.8 ? 1 : -1) *
          lerp(0.55, 1, random()),
        whorl: row > 0 && random() < 0.36,
      });
    }
  }
  return out;
}

/** How light a lock is: its place in the light, darker towards the belly. */
export const lightOf = (view: View, n: Vec) =>
  clamp(0.16 + 0.68 * view.light(n) + 0.08 * Math.min(0, n.y));

function screenLock(view: View, l: Placed, long = 1): Lock {
  const root = view.at(l.p),
    h = view.turn(l.hang),
    seen = Math.hypot(h.x, h.y) || 1;
  // The lowest row is short: it ends at the belly, not over the legs.
  const length =
    l.size * (l.row ? 1.32 : 0.9) * long * lerp(0.72, 1, clamp(seen));
  const angle = Math.atan2(-h.y, h.x);
  // Its root sits up the coat, so the lock's middle is on its own spot.
  return {
    at: {
      x: root.x - Math.cos(angle) * length * 0.42,
      y: root.y - Math.sin(angle) * length * 0.42,
    },
    angle,
    length,
    width: l.size,
    // A lock seen from the far side curls the other way on screen.
    curl: l.curl * (Math.cos(view.yaw) >= -0.01 ? 1 : -1),
    light: lightOf(view, l.n),
    // Edge-on at the rim a round curl would not show.
    whorl: l.whorl && view.turn(l.n).z > 0.35,
  };
}

export function paintCoat(
  ctx: Ctx,
  view: View,
  coat: Coat,
  m: Materials,
  tilt?: Tilt,
) {
  const locks = layCoat(coat).map((l) =>
    tilt
      ? { ...l, p: tilt.at(l.p), n: tilt.turn(l.n), hang: tilt.turn(l.hang) }
      : l,
  );
  const seen = locks.map((l) => ({
    l,
    facing: view.turn(l.n).z,
    depth: view.at(l.p).z,
  }));
  const paint = ({ l }: (typeof seen)[number]) =>
    paintLock(
      ctx,
      screenLock(view, l, coat.long),
      coat.wool?.(l.p) ?? m.fleece,
      m.shade,
    );
  // The far rim first: only its tips show past the body.
  seen
    .filter((s) => s.facing < 0.04 && s.facing > -0.35)
    .sort((a, b) => a.depth - b.depth)
    .forEach(paint);
  ctx.fillStyle = tone(coat.wool?.(coat.center) ?? m.fleece, 0.22);
  ctx.fill(
    hull(seen.filter((s) => s.facing > -0.35).map((s) => view.at(s.l.p))),
  );
  seen
    .filter((s) => s.facing >= 0.04)
    .sort((a, b) => a.l.row - b.l.row || a.depth - b.depth)
    .forEach(paint);
}

/** A closed outline round points: under the locks, so no gap shows through. */
function hull(points: Pt[]): Path2D {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const half = (list: Pt[]) => {
    const out: Pt[] = [];
    for (const p of list) {
      while (out.length > 1) {
        const [a, b] = out.slice(-2);
        if ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) > 0) break;
        out.pop();
      }
      out.push(p);
    }
    out.pop();
    return out;
  };
  return blob([...half(sorted), ...half(sorted.reverse())]);
}
