import { hash, mix, span, lerpColor } from "../fx-timing";
import {
  aloft,
  HALVES,
  layerAt,
  nearness,
  put,
  shape,
  spot,
  strip,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
  SHADE,
} from "./aura-kit";
import { still } from "./still-part";

/**
 * Petal (Rare): two branches in full bloom curve round the fighter from
 * behind, like a wreath left open in front, and their petals come loose and
 * drift round on the air.
 */
const BARK = { ink: 0x3d2118, base: 0x7a4a32, lit: 0xb07a55 };
const LEAF = { ink: 0x24512b, base: 0x5fae4e, lit: 0x9ddb6c };
const BLOOM = [
  { ink: 0x9c3463, base: 0xffa9cb, lit: 0xffd3e4, heart: 0xe8588f },
  { ink: 0x9c3463, base: 0xffe3ee, lit: 0xffffff, heart: 0xff8ab4 },
];
const POLLEN = 0xffd75a;

/** How far round each branch goes, from beside the back's middle. */
const FROM = 0.05 * Math.PI,
  TO = 0.8 * Math.PI;
/** `k` of the way along the branch on `side` (-1 left, 1 right). */
interface Way {
  a: number;
  r: number;
  h: number;
}
const way = (side: number, k: number): Way => ({
  a: -Math.PI / 2 + side * mix(FROM, TO, k),
  r: 47 + 2.6 * Math.sin(k * 8 + side),
  h: mix(14, 5, k) + 2.2 * Math.sin(k * 10 + side * 2),
});
const on = (s: AuraStage, { a, r, h }: Way) => spot(s, a, r, h);

/** A stroke through `pts`, `wide(k)` to each side of it. */
function ribbon(
  g: G,
  pts: Pt[],
  wide: (k: number) => number,
  color: number,
  alpha = 1,
) {
  const n = pts.length - 1,
    edge = (side: number) =>
      pts.map((p, i) => {
        const [q, r] = [pts[Math.max(0, i - 1)], pts[Math.min(n, i + 1)]],
          long = Math.hypot(r.x - q.x, r.y - q.y) || 1,
          w = (wide(i / n) * side) / long;
        return { x: p.x - (r.y - q.y) * w, y: p.y + (r.x - q.x) * w };
      });
  strip(g, edge(1), edge(-1), color, alpha);
}

/** A petal round the bloom's heart at `b`, `grow` past its edge. */
const petalAt = (b: number, r: number, grow = 0) =>
  (
    [
      [0, 0.12 * r],
      [-0.58, 0.72 * r + grow],
      [-0.24, r + grow],
      [0.24, r + grow],
      [0.58, 0.72 * r + grow],
    ] as const
  ).map(([d, out]) => {
    const a = b + d * (1 + grow / r);
    // It faces up and toward the camera.
    return [Math.cos(a) * out, Math.sin(a) * out * 0.84] as const;
  });
const FIVE = [0, 1, 2, 3, 4].map((i) => (i / 5) * TAU);
const five = (r: number, turn: number) =>
  FIVE.map((b) => [Math.cos(b + turn) * r, Math.sin(b + turn) * r * 0.84]) as [
    number,
    number,
  ][];
function bloom(g: G, p: Pt, r: number, kind: number, turn: number) {
  const c = BLOOM[kind];
  for (const b of FIVE) shape(g, put(p, petalAt(b + turn, r, 1.1)), c.ink);
  for (const b of FIVE) {
    const lit = Math.sin(b + turn + 0.7) < 0;
    shape(g, put(p, petalAt(b + turn, r)), lit ? c.lit : c.base);
  }
  shape(g, put(p, five(r * 0.36, turn + 0.6)), c.heart);
  shape(g, put(p, five(r * 0.19, turn)), POLLEN);
}
function leaf(g: G, p: Pt, long: number, turn: number) {
  const at = (x: number, y: number) =>
    [
      x * Math.cos(turn) - y * Math.sin(turn),
      x * Math.sin(turn) + y * Math.cos(turn),
    ] as const;
  const w = long * 0.3;
  shape(
    g,
    put(p, [
      at(-1.2, 0),
      at(long * 0.45, -w - 1.2),
      at(long + 1.6, 0),
      at(long * 0.45, w + 1.2),
    ]),
    LEAF.ink,
  );
  shape(g, put(p, [at(0, 0), at(long * 0.45, -w), at(long, 0)]), LEAF.lit);
  shape(g, put(p, [at(0, 0), at(long * 0.45, w), at(long, 0)]), LEAF.base);
}

/** What grows on a branch, along it: how big, which bloom, how it turns. */
const BLOOMS = [
  { k: 0.08, r: 10.5, kind: 0, up: 4 },
  { k: 0.34, r: 8.8, kind: 1, up: -1 },
  // Over the joint between the half behind the fighter and the one in front.
  { k: 0.61, r: 10.5, kind: 0, up: 2 },
  { k: 0.8, r: 8.6, kind: 1, up: 1 },
  { k: 0.95, r: 6.4, kind: 0, up: 1 },
];
const LEAVES = [0.2, 0.46, 0.7, 0.88, 1];
const BRANCH_STEPS = 14;

function drawBranches(g: G, s: AuraStage, near: boolean) {
  for (const side of [-1, 1]) {
    const steps = Array.from({ length: BRANCH_STEPS + 1 }, (_, i) =>
      way(side, i / BRANCH_STEPS),
    ).filter(
      ({ a }) =>
        nearness(a) > (near ? -0.12 : -2) && (near || nearness(a) < 0.12),
    );
    const bark = steps.map((w) => on(s, w)),
      thick = (k: number) => (near ? mix(2.7, 0.9, k) : mix(3.4, 2.4, k));
    ribbon(g, bark, (k) => thick(k) + 1.1, BARK.ink);
    ribbon(g, bark, thick, BARK.base);
    ribbon(
      g,
      bark.map((p) => ({ x: p.x - 0.4, y: p.y - thick(0) * 0.35 })),
      (k) => thick(k) * 0.35,
      BARK.lit,
    );
    LEAVES.forEach((k, i) => {
      const w = way(side, k);
      if (nearness(w.a) > 0 !== near) return;
      const out = i % 2 ? 1 : -1;
      leaf(
        g,
        on(s, w),
        11,
        // Away from the branch, outward or inward by turns.
        Math.atan2(Math.sin(w.a) * s.flat * out - 0.6, Math.cos(w.a) * out),
      );
    });
    BLOOMS.forEach(({ k, r, kind, up }, i) => {
      const w = way(side, k);
      if (nearness(w.a) > 0 !== near) return;
      bloom(
        g,
        on(s, { ...w, h: w.h + up }),
        r,
        side > 0 ? kind : 1 - kind,
        i * 1.7 + side,
      );
    });
  }
}
/** The branches' shadow, and petals that already fell. */
const floor = still((g, s) => {
  for (const side of [-1, 1])
    ribbon(
      g,
      Array.from({ length: BRANCH_STEPS + 1 }, (_, i) => {
        const w = way(side, i / BRANCH_STEPS);
        return spot(s, w.a, w.r - 1);
      }),
      (k) => mix(5, 3.5, k) * Math.max(0.6, s.flat),
      SHADE,
      0.3,
    );
});
const fallen = still((g, s) => {
  for (let i = 0; i < 9; i++) {
    const p = spot(s, i * 2.4 + 0.4, 28 + 10 * hash(i)),
      w = 2.6 + hash(i + 5);
    shape(
      g,
      put(
        p,
        [
          [-1, 0],
          [0, -0.9],
          [1.1, 0.1],
          [0.1, 0.8],
        ],
        w * Math.max(0.4, s.flat),
        w,
      ),
      BLOOM[i % 2].base,
    );
  }
});
const BRANCHES = HALVES.map(({ near }) => ({
  near,
  draw: still((g, s) => drawBranches(g, s, near)),
}));

/** Petals on the air, and how long one takes to come down. */
const PETALS = 9,
  FALL_MS = 5400;
function petal(s: AuraStage, i: number, turn: number) {
  const k = (s.t / FALL_MS + hash(i * 3 + 1)) % 1,
    a = turn + (i / PETALS) * TAU + 0.3 * Math.sin(k * TAU),
    // Higher behind the fighter than in front, still under every snout.
    high = mix(28, 15, (nearness(a) + 1) / 2),
    p = aloft(s, a, 50 + 7 * Math.sin(k * TAU + i), high * (1 - k)),
    // It appears as it comes loose and is gone as it lands.
    shown = span(k, 0, 0.15) * (1 - span(k, 0.82, 1)),
    tumble = Math.sin(k * TAU * 2 + i * 2),
    lean = 0.5 * Math.cos(k * TAU * 2 + i),
    w = 4.2 * (0.35 + 0.65 * Math.abs(tumble)),
    c = BLOOM[i % 2];
  shape(
    layerAt(s, a),
    put(
      p,
      [
        [-1, lean],
        [-0.1, -1 + lean * 0.4],
        [1.1, -lean],
        [0.1, 0.9 - lean * 0.4],
      ],
      3.4,
      w,
    ),
    // One side of it, then the other, as it rolls over.
    lerpColor(BLOOM[0].base, c.lit, span(tumble, -0.35, 0.35)),
    shown,
  );
}

export function drawPetal(s: AuraStage) {
  floor(s.back, s);
  if (s.lavish) fallen(s.back, s);
  for (const { near, draw } of BRANCHES) draw(near ? s.front : s.back, s);
  const turn = turnAt(s);
  for (let i = 0; i < PETALS; i += s.lavish ? 1 : 2) petal(s, i, turn);
}
