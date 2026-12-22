/**
 * A balloon's outline as an SVG path: an oval (a superellipse of squareness
 * `n`), a shout's burst, a Keeper's slow waves, each a touch uneven the way
 * a hand draws it (from a seed, so a balloon looks the same every time), and
 * the slim curved tail that grows out of it.
 */
export interface Point {
  x: number;
  y: number;
}
export type Outline = "oval" | "burst" | "wave";

/** A balloon's body: its middle, half width, half height and squareness. */
export interface Body extends Point {
  a: number;
  b: number;
  n: number;
}

/** 0 to 1, the same for one `seed` every time. */
export function rolls(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** The point of a body's rim seen from its middle at `angle`. */
export function rimAt({ x, y, a, b, n }: Body, angle: number): Point {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const r = (Math.abs(c / a) ** n + Math.abs(s / b) ** n) ** (-1 / n);
  return { x: x + r * c, y: y + r * s };
}

/** `count` points round the rim, evenly apart along it. */
function evenly(body: Body, count: number): Point[] {
  const fine = Array.from({ length: 361 }, (_, i) =>
    rimAt(body, (i / 360) * 2 * Math.PI),
  );
  const run = [0];
  for (let i = 1; i < fine.length; i++)
    run.push(
      run[i - 1] + Math.hypot(fine[i].x - fine[i - 1].x, fine[i].y - fine[i - 1].y),
    );
  const out: Point[] = [];
  let j = 0;
  for (let i = 0; i < count; i++) {
    const want = (i / count) * run[360];
    while (run[j + 1] < want) j++;
    const t = (want - run[j]) / (run[j + 1] - run[j] || 1);
    out.push({
      x: fine[j].x + (fine[j + 1].x - fine[j].x) * t,
      y: fine[j].y + (fine[j + 1].y - fine[j].y) * t,
    });
  }
  return out;
}

const num = (v: number) => v.toFixed(2);
const at = (p: Point) => `${num(p.x)} ${num(p.y)}`;

/** A smooth closed curve through `points`. */
function smooth(points: Point[]) {
  const n = points.length;
  let d = `M${at(points[0])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [-1, 0, 1, 2].map((k) => points[(i + k + n) % n]);
    d += `C${num(p1.x + (p2.x - p0.x) / 6)} ${num(p1.y + (p2.y - p0.y) / 6)} ${num(p2.x - (p3.x - p1.x) / 6)} ${num(p2.y - (p3.y - p1.y) / 6)} ${at(p2)}`;
  }
  return `${d}Z`;
}

/** `p` moved `by` px straight out from the body's middle, along its rim's way out. */
function outward(body: Body, p: Point, by: number): Point {
  const nx = Math.sign(p.x - body.x) * Math.abs((p.x - body.x) / body.a) ** (body.n - 1) / body.a;
  const ny = Math.sign(p.y - body.y) * Math.abs((p.y - body.y) / body.b) ** (body.n - 1) / body.b;
  const l = Math.hypot(nx, ny) || 1;
  return { x: p.x + (nx / l) * by, y: p.y + (ny / l) * by };
}

/** How far a hand strays from the true curve, px. */
export function bodyPath(
  body: Body,
  outline: Outline,
  seed: string,
  { stray, unit }: { stray: number; unit: number },
) {
  const roll = rolls(seed);
  const round = 2 * Math.PI;
  if (outline === "burst") {
    const around = Math.PI * (3 * (body.a + body.b) - Math.sqrt((3 * body.a + body.b) * (body.a + 3 * body.b)));
    const count = Math.max(11, Math.round(around / (13 * unit)));
    const rim = evenly(body, count * 2);
    const tip = (i: number) => outward(body, rim[(i * 2) % rim.length], lengths[i % count] * unit);
    const lengths = Array.from({ length: count }, (_, i) => (i % 2 ? 4 : 7) + roll() * 2.5);
    let d = `M${at(tip(0))}`;
    for (let i = 0; i < count; i++)
      d += `Q${at(outward(body, rim[i * 2 + 1], -2.5 * unit))} ${at(tip(i + 1))}`;
    return `${d}Z`;
  }
  const phases = [roll() * round, roll() * round, roll() * round];
  if (outline === "wave") {
    const around = 2 * Math.PI * Math.sqrt((body.a ** 2 + body.b ** 2) / 2);
    const waves = Math.max(7, Math.round(around / (30 * unit)));
    const rim = evenly(body, waves * 8);
    return smooth(
      rim.map((p, i) => {
        const t = (i / rim.length) * round;
        return outward(
          body,
          p,
          (1.3 + 1.5 * Math.sin(waves * t + phases[0]) * (0.75 + 0.25 * Math.sin(2 * t + phases[1]))) * unit,
        );
      }),
    );
  }
  const rim = evenly(body, 28);
  return smooth(
    rim.map((p, i) => {
      const t = (i / rim.length) * round;
      return outward(
        body,
        p,
        stray * (Math.sin(2 * t + phases[0]) + 0.6 * Math.sin(3 * t + phases[1]) + 0.35 * Math.sin(5 * t + phases[2])),
      );
    }),
  );
}

export interface Tail {
  root: Point;
  tip: Point;
  /** Where its middle line bends toward. */
  bend: Point;
  /** Half its width at the root, px. */
  half: number;
}

/** The same tail with `by` px left off its tip (under 0: longer). */
export function shorter(tail: Tail, by: number): Tail {
  const share = Math.min(0.6, by / (Math.hypot(tail.tip.x - tail.root.x, tail.tip.y - tail.root.y) || 1));
  const near = (p: Point) => ({ x: p.x + (tail.root.x - p.x) * share, y: p.y + (tail.root.y - p.y) * share });
  return { ...tail, tip: near(tail.tip), bend: near(tail.bend) };
}

/** A slim curved tail from the rim to its tip, its root inside the body. */
export function tailPath({ root, tip, bend, half }: Tail) {
  const dx = bend.x - root.x,
    dy = bend.y - root.y;
  const l = Math.hypot(dx, dy) || 1;
  const across = { x: -dy / l, y: dx / l };
  const back = { x: root.x - (dx / l) * half, y: root.y - (dy / l) * half };
  const side = (p: Point, by: number) => ({ x: p.x + across.x * by, y: p.y + across.y * by });
  return (
    `M${at(side(back, half * 1.5))}L${at(side(root, half))}` +
    `Q${at(side(bend, half * 0.42))} ${at(tip)}` +
    `Q${at(side(bend, -half * 0.42))} ${at(side(root, -half))}` +
    `L${at(side(back, -half * 1.5))}Z`
  );
}

/** A short band joining two bodies, for one speaker's two balloons. */
export function neckPath(from: Point, to: Point, half: number) {
  const l = Math.hypot(to.x - from.x, to.y - from.y) || 1;
  const across = { x: -(to.y - from.y) / l, y: (to.x - from.x) / l };
  const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  const side = (p: Point, by: number) => ({ x: p.x + across.x * by, y: p.y + across.y * by });
  return (
    `M${at(side(from, half * 1.3))}Q${at(side(mid, half * 0.7))} ${at(side(to, half * 1.3))}` +
    `L${at(side(to, -half * 1.3))}Q${at(side(mid, -half * 0.7))} ${at(side(from, -half * 1.3))}Z`
  );
}
