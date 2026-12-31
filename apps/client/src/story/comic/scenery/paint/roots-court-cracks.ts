/**
 * Where the root court's trodden earth has cracked: a few thin lines, each
 * broken and thinning out at both ends. Some run round the floor beside the
 * old paving, some in from the roots that push at its edge. The middle,
 * where they fight, has almost none.
 */
import { ROOTS } from "./roots-palette";
import { light, FLAT } from "./roots-court-place";
import { css, hash01, rng, trace, type Ctx } from "./brush";
import type { Point } from "./roots-wood";

/** How many of each, how far from the middle they begin, how long (px). */
const ROUND = { many: 15, from: 330, to: 800, long: [70, 190] },
  INWARD = { many: 14, from: 640, to: 900, long: [80, 210] };
const STEP = 7;

export function cracks(c: Ctx) {
  const r = rng(307);
  const between = (from: number, to: number) => from + (to - from) * r();
  const start = ({ from, to }: { from: number; to: number }) => ({
    turn: r() * Math.PI * 2,
    out: between(from, to),
  });
  for (let i = 0; i < ROUND.many; i++) {
    const { turn, out } = start(ROUND);
    const way = r() < 0.5 ? -1 : 1;
    crack(c, 500 + i, between(ROUND.long[0], ROUND.long[1]), (at) => ({
      turn: turn + (way * at) / out,
      out: out + at * 0.12,
    }));
  }
  for (let i = 0; i < INWARD.many; i++) {
    const { turn, out } = start(INWARD);
    const drift = between(-0.25, 0.25);
    crack(c, 600 + i, between(INWARD.long[0], INWARD.long[1]), (at) => ({
      turn: turn + (drift * at) / out,
      out: out - at,
    }));
  }
}

/** One crack `long` px along `path` (a turn and a way out from the middle). */
function crack(
  c: Ctx,
  seed: number,
  long: number,
  path: (at: number) => { turn: number; out: number },
) {
  const steps = Math.round(long / STEP);
  const wide = 1.5 + hash01(seed, 1) * 1.5;
  let strays = 0;
  const line = Array.from({ length: steps + 1 }, (_, i): Point => {
    strays += (hash01(seed, 10 + i) - 0.5) * 9;
    const { turn, out } = path(i * STEP);
    const far = out + strays;
    return [
      light.x + Math.cos(turn) * far,
      light.y + Math.sin(turn) * far * FLAT,
    ];
  });
  // Broken where the earth has closed over it.
  const open = (i: number) => hash01(seed, 200 + Math.floor(i / 3)) > 0.22;
  const half = (i: number) =>
    (wide / 2) * Math.sin(Math.PI * Math.min(1, i / steps)) ** 0.7;
  c.fillStyle = css(ROOTS.earthDeep, 0.3 + hash01(seed, 2) * 0.22);
  for (let i = 0; i < steps; i++) {
    if (!open(i)) continue;
    const [ax, ay] = line[i],
      [bx, by] = line[i + 1];
    const d = Math.hypot(bx - ax, by - ay) || 1,
      nx = -(by - ay) / d,
      ny = (bx - ax) / d;
    // It closes to a point where the next stretch is shut.
    const h0 = i && open(i - 1) ? half(i) : 0,
      h1 = i + 1 < steps && open(i + 1) ? half(i + 1) : 0;
    trace(c, [
      [ax + nx * h0, ay + ny * h0],
      [bx + nx * h1, by + ny * h1],
      [bx - nx * h1, by - ny * h1],
      [ax - nx * h0, ay - ny * h0],
    ]);
    c.fill();
  }
}
