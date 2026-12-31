/**
 * A bubble's outline as SVG paths: the oval, or a shout's burst, a touch
 * uneven the way a hand draws it (from a seed, so a bubble looks the same
 * every time), and the slim curved tail that grows out of it.
 */
import { outAt, rimAt, tuckedIn, type Oval, type Point } from "./oval";

const TURN = 2 * Math.PI;

/** Numbers from 0 to 1, the same for one `seed` every time. */
export function rolls(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** `count` points round the rim, evenly apart along it. */
function evenly(oval: Oval, count: number): Point[] {
  const STEPS = 180;
  const fine = Array.from({ length: STEPS + 1 }, (_, i) =>
    rimAt(oval, (i / STEPS) * TURN),
  );
  const run = [0];
  for (let i = 1; i <= STEPS; i++)
    run.push(
      run[i - 1] +
        Math.hypot(fine[i].x - fine[i - 1].x, fine[i].y - fine[i - 1].y),
    );
  let j = 0;
  return Array.from({ length: count }, (_, i) => {
    const want = (i / count) * run[STEPS];
    while (run[j + 1] < want) j++;
    const share = (want - run[j]) / (run[j + 1] - run[j] || 1);
    return mix(fine[j], fine[j + 1], share);
  });
}

const mix = (p: Point, q: Point, share: number): Point => ({
  x: p.x + (q.x - p.x) * share,
  y: p.y + (q.y - p.y) * share,
});
const moved = (p: Point, way: Point, by: number): Point => ({
  x: p.x + way.x * by,
  y: p.y + way.y * by,
});
const at = (p: Point) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;

/** A smooth closed curve through `points`. */
function smooth(points: Point[]) {
  const n = points.length;
  let d = `M${at(points[0])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n]);
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += `C${at(c1)} ${at(c2)} ${at(p2)}`;
  }
  return `${d}Z`;
}

/** The oval, straying up to about `stray` px from the true curve. */
export function ovalPath(oval: Oval, seed: string, stray: number) {
  const roll = rolls(seed);
  const [p2, p3, p5] = [roll() * TURN, roll() * TURN, roll() * TURN];
  const rim = evenly(oval, 28);
  return smooth(
    rim.map((p, i) => {
      const t = (i / rim.length) * TURN;
      const by =
        Math.sin(2 * t + p2) +
        0.6 * Math.sin(3 * t + p3) +
        0.35 * Math.sin(5 * t + p5);
      return moved(p, outAt(oval, p), stray * by);
    }),
  );
}

/** A shout's burst: spikes long and short round the oval. */
const SPIKE = { apart: 13, short: 4, long: 7, uneven: 2.5, dip: 2.5 };

export function burstPath(oval: Oval, seed: string, unit: number) {
  const roll = rolls(seed);
  const { a, b } = oval;
  const around = Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b)));
  // An even number, so a long spike never stands beside a long one.
  const pairs = Math.max(6, Math.round(around / (2 * SPIKE.apart * unit)));
  const rim = evenly(oval, pairs * 4);
  const tips = Array.from({ length: pairs * 2 }, (_, i) => {
    const p = rim[i * 2];
    const length = (i % 2 ? SPIKE.short : SPIKE.long) + roll() * SPIKE.uneven;
    return moved(p, outAt(oval, p), length * unit);
  });
  let d = `M${at(tips[0])}`;
  tips.forEach((_, i) => {
    const p = rim[i * 2 + 1];
    const dip = moved(p, outAt(oval, p), -SPIKE.dip * unit);
    d += `Q${at(dip)} ${at(tips[(i + 1) % tips.length])}`;
  });
  return `${d}Z`;
}

/** A tail: from its root on the rim, bending, to its tip. */
export interface TailCurve {
  root: Point;
  bend: Point;
  tip: Point;
  /** Half its width at the root, px. */
  half: number;
}

/** The same tail `by` px longer at its tip (under 0: shorter). */
export function longer(tail: TailCurve, by: number): TailCurve {
  const { root, tip, bend } = tail;
  const length = Math.hypot(tip.x - root.x, tip.y - root.y) || 1;
  const share = Math.max(0.4, 1 + by / length);
  return {
    ...tail,
    tip: mix(root, tip, share),
    bend: mix(root, bend, share),
  };
}

/** How wide a tail still is at its bend, of its root. */
export const BEND_HALF = 0.42;

/** The tail's shape; its root reaches into the body, so no seam shows, and
 *  stays inside it: at a narrow end its corners came out as a notch. */
export function tailPath({ root, tip, bend, half }: TailCurve, body: Oval) {
  const l = Math.hypot(bend.x - root.x, bend.y - root.y) || 1;
  const along = { x: (bend.x - root.x) / l, y: (bend.y - root.y) / l };
  const across = { x: -along.y, y: along.x };
  const inside = moved(root, along, -half);
  const side = (p: Point, by: number) => at(moved(p, across, by));
  const corner = (by: number) => at(tuckedIn(body, moved(inside, across, by)));
  return (
    `M${corner(half * 1.5)}L${side(root, half)}` +
    `Q${side(bend, half * BEND_HALF)} ${at(tip)}` +
    `Q${side(bend, -half * BEND_HALF)} ${side(root, -half)}` +
    `L${corner(-half * 1.5)}Z`
  );
}
