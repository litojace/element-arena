import { hash } from "../fx-kits";
import type { G } from "../fx-kits";

/**
 * Lightning with a body, for Thunderstorm: a forked bolt that keeps its shape
 * while it stands and cools, and the branching burn it leaves on a floor.
 * Shapes are worked out once a strike and drawn from then on.
 */
export type Pt = { x: number; y: number };

/** One straight piece: where it runs, how wide at each end, how far along. */
export interface Piece {
  a: Pt;
  b: Pt;
  wide: number;
  /** 0 where the lightning starts, 1 at its furthest tip. */
  far: number;
  /** The end of it that runs out to a point, if one does. */
  point?: "a" | "b";
}

/** A crooked line from `from` to `to`: kinks sharp and uneven, never a wave. */
function crooked(from: Pt, to: Pt, kinks: number, bend: number, seed: number) {
  const dx = to.x - from.x,
    dy = to.y - from.y;
  return Array.from({ length: kinks + 1 }, (_, i) => {
    const end = i === 0 || i === kinks,
      k = end ? i / kinks : (i + (hash(seed + i * 7) - 0.5) * 0.7) / kinks,
      // Kinks go left, right, left: lightning's zigzag, each its own size.
      off = end
        ? 0
        : (i % 2 ? 1 : -1) * bend * (0.35 + 0.65 * hash(seed + i * 3));
    return { x: from.x + dx * k - dy * off, y: from.y + dy * k + dx * off };
  });
}

const pieces = (
  line: Pt[],
  wide: (k: number) => number,
  far: (k: number) => number,
): Piece[] =>
  line.slice(1).map((b, i) => ({
    a: line[i],
    b,
    wide: wide((i + 0.5) / (line.length - 1)),
    far: far((i + 1) / (line.length - 1)),
  }));

/**
 * A bolt from the cloud at `from` to the floor at `to`, with `forks` forks.
 * With `via` it bends through there, clear of what hangs in between.
 */
export function forkedBolt(
  from: Pt,
  to: Pt,
  forks: number,
  seed: number,
  via?: Pt,
) {
  const trunk = via
      ? [
          ...crooked(from, via, 4, 0.13, seed),
          ...crooked(via, to, 4, 0.16, seed + 3).slice(1),
        ]
      : crooked(from, to, 7, 0.085, seed),
    high = to.y - from.y,
    out = pieces(
      trunk,
      (k) => 1 - 0.3 * k,
      (k) => k,
    );
  // It strikes with a point: a blunt end would be a finger laid on the floor.
  out.at(-1)!.point = "b";
  for (let f = 0; f < forks; f++) {
    const side = f % 2 ? 1 : -1,
      root = trunk[2 + Math.floor((f * 4) / Math.max(1, forks))],
      long = high * (0.2 + 0.16 * hash(seed + f * 13)),
      tip = {
        x: root.x + side * long * (0.6 + 0.4 * hash(seed + f * 5)),
        y: Math.min(to.y, root.y + long * 0.95),
      },
      at = (root.y - from.y) / high;
    out.push(
      ...pieces(
        crooked(root, tip, 4, 0.14, seed + f * 31),
        (k) => 0.55 * (1 - 0.8 * k),
        (k) => Math.min(1, at + 0.3 * k),
      ),
    );
  }
  return out;
}

/**
 * A thread of static that climbs from the floor at `foot` and ends in the air
 * at `tip`: out of a point, broad low down, and into one.
 */
export function feeler(foot: Pt, tip: Pt, seed: number) {
  const line = pieces(
    crooked(foot, tip, 6, 0.13, seed),
    (k) => 1 - 0.85 * k,
    (k) => k,
  );
  line[0].point = "a";
  line.at(-1)!.point = "b";
  return line;
}

/**
 * The burn lightning leaves (a Lichtenberg figure): limbs that fork again and
 * again out from the strike, round (0, 0), the furthest tips 1 away.
 */
export function burnFigure(seed: number, limbs: number): Piece[] {
  const out: Piece[] = [];
  const grow = (
    from: Pt,
    way: number,
    long: number,
    wide: number,
    n: number,
  ) => {
    let at = from,
      turn = way;
    const steps = n ? 3 : 4;
    for (let i = 0; i < steps; i++) {
      const s = seed + out.length * 1.7;
      turn = way + (hash(s) - 0.5) * 0.9;
      const step = (long / steps) * (0.8 + 0.4 * hash(s + 3)),
        to = {
          x: at.x + Math.cos(turn) * step,
          y: at.y + Math.sin(turn) * step,
        },
        reach = Math.hypot(to.x, to.y);
      if (reach > 1) return;
      const w = wide * (1 - (0.7 * i) / steps);
      out.push({ a: at, b: to, wide: w, far: reach });
      if (n < 2 && i < steps - (n ? 1 : 0))
        grow(
          to,
          turn + ((i + n) % 2 ? 1 : -1) * (0.5 + 0.45 * hash(s + 9)),
          long * 0.48,
          w * 0.6,
          n + 1,
        );
      at = to;
    }
  };
  for (let i = 0; i < limbs; i++)
    grow(
      { x: 0, y: 0 },
      ((i + 0.6 * hash(seed + i * 19)) / limbs) * Math.PI * 2,
      0.86 + 0.14 * hash(seed + i * 23),
      1,
      0,
    );
  return out;
}

/** A piece `w` wide at one end, and a point at the other. */
function pointed(g: G, { a, b, point }: Piece, w: number) {
  const [tip, foot] = point === "a" ? [a, b] : [b, a],
    long = Math.max(0.01, Math.hypot(tip.x - foot.x, tip.y - foot.y)),
    nx = (((foot.y - tip.y) / long) * w) / 2,
    ny = (((tip.x - foot.x) / long) * w) / 2;
  g.fillPoints(
    [
      { x: foot.x + nx, y: foot.y + ny },
      tip,
      { x: foot.x - nx, y: foot.y - ny },
    ],
    true,
  );
}

/** From this alpha on lightning counts as solid. */
export const SOLID = 0.98;
/**
 * Pieces drawn `wide` across, `show` 0..1 for each. `round`: with round
 * joints; not said, only where it is solid (two layers would show there).
 */
export function strokePieces(
  g: G,
  all: Piece[],
  wide: number,
  color: number,
  alpha: number,
  show: (p: Piece) => number = () => 1,
  round?: boolean,
) {
  for (const p of all) {
    const k = show(p) * alpha;
    if (k <= 0.02) continue;
    const w = p.wide * wide;
    if (p.point) {
      pointed(g.fillStyle(color, k), p, w);
      continue;
    }
    g.lineStyle(w, color, k).lineBetween(p.a.x, p.a.y, p.b.x, p.b.y);
    if (w > 3 && (round ?? k > SOLID))
      g.fillStyle(color, k).fillEllipse(p.b.x, p.b.y, w, w, 8);
  }
}
