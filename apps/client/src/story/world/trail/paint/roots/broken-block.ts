/**
 * A dressed block that fell: one of its corners broke off, the break pale and
 * uneven, its crumbs beside it. Like the comic's `fallenBlock`, but nobody's
 * box: the arches here are as broken (roots-stone.ts).
 */
import {
  hash01,
  ink,
  rng,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { block } from "../../../../comic/scenery/paint/roots-stone";
import type { P } from "./rim";

const between = (a: P, b: P, t: number): P => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** The edge of a break from `a` to `b`: `n` bites out of a straight line. */
function bitten(a: P, b: P, deep: number, seed: number, n = 3): P[] {
  return Array.from({ length: n }, (_, i) => {
    const [x, y] = between(a, b, (i + 1) / (n + 1));
    const off = (hash01(seed, i) - 0.5) * deep;
    return [x + off, y + off * 0.7] as const;
  });
}

/** The block, its foot at (x, y), `s` wide; the corner that broke off is one
 *  of its two outer ones, so its outline shows it. */
export function brokenBlock(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
) {
  const own = (n: number) => hash01(seed, n);
  const high = s * (0.36 + own(5) * 0.14);
  // It lies a little over to one side.
  const lean = (own(6) - 0.5) * 0.3;
  const near: P = [x - s * 0.1, y + s * 0.1],
    left: P = [x - s * 0.62, y - s * 0.06],
    right: P = [x + s * 0.55, y - s * 0.03],
    back: P = [x + s * 0.04, y - s * 0.2];
  const up = ([px, py]: P): P => [
    px + high * lean,
    py - high + (px - x) * lean * 0.4,
  ];
  const west = own(8) > 0.5;
  const lost = west ? left : right,
    kept = west ? right : left;
  // Where the break meets the edge below it, the one toward us and the back.
  const low = between(up(lost), lost, 0.45 + own(7) * 0.35),
    front = between(up(lost), up(near), 0.34 + own(9) * 0.24),
    rear = between(up(lost), up(back), 0.3 + own(11) * 0.3);
  const deep = s * 0.13;
  const down = bitten(low, front, deep, seed + 1),
    over = bitten(front, rear, deep, seed + 2),
    behind = bitten(rear, low, deep, seed + 3);
  const [toLight, away] = [0.2, -0.45];
  block(c, [kept, near, up(near), up(kept)], seed, west ? away : toLight, 0.06);
  block(
    c,
    [lost, near, up(near), front, ...[...down].reverse(), low],
    seed + 1,
    west ? toLight : away,
    0.06,
  );
  block(
    c,
    [up(kept), up(near), front, ...over, rear, up(back)],
    seed + 2,
    0.42,
    0.06,
  );
  // The break itself: rough stone no hand dressed.
  block(
    c,
    [low, ...down, front, ...over, rear, ...behind],
    seed + 3,
    west ? 0.05 : -0.2,
    0,
  );
  crumbs(c, x, y, s, seed);
}

function crumbs(c: Ctx, x: number, y: number, s: number, seed: number) {
  const r = rng(seed * 13 + 5);
  for (let i = 0; i < 4; i++) {
    const cx = x - s * 0.1 + (r() - 0.5) * s * 0.9,
      cy = y + s * (0.12 + r() * 0.12),
      big = s * (0.035 + r() * 0.05);
    const pts = Array.from({ length: 6 }, (_, n): P => {
      const a = (n / 6) * Math.PI * 2;
      const d = big * (0.75 + r() * 0.5);
      return [cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7];
    });
    block(c, pts, seed + 20 + i, 0.2, 0);
    trace(c, pts);
    ink(c, 1.2, 0.35);
  }
}
