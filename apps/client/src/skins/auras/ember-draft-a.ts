import { lerpColor, mix } from "../fx-timing";
import {
  drawsTriangles,
  glint,
  glow,
  passing,
  put,
  shape,
  SHADE,
  spot,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type Corner,
  type G,
  type Pt,
} from "./aura-kit";
import { bar } from "./critter";
import { bead, corners } from "./round";
import { still } from "./still-part";

/**
 * Ember Festival, direction A: a paper festival dragon curled up asleep all
 * the way round the fighter, its head on its own tail, a light inside it
 * wandering slowly from fold to fold.
 */
const PAPER = {
    ink: 0x5a1c12,
    shade: 0xc23f16,
    base: 0xff7d22,
    lit: 0xffb13d,
    top: 0xffd873,
    deep: 0xc94c12,
    scale: 0xff9a30,
  },
  CREST = { ink: 0x0f4a4d, shade: 0x1c8f8a, base: 0x3fd0b4 },
  CREAM = { shade: 0xf0b765, base: 0xffe9b8, lit: 0xfffbe9 },
  LIGHT = 0xffef9e;

const deg = (d: number) => (d / 180) * Math.PI;
/** Its body, from its neck back round the fighter to its tail's end under its
 *  chin, in angles of the ring. */
const NECK = deg(146),
  TAIL = deg(146 + 344);
const R = 53;
/** How far along it angle `a` is: 0 at its neck, 1 at its tail's end. */
const along = (a: number) => (a - NECK) / (TAIL - NECK);
/** How thick it is there, and how far out: its tail comes round outside. */
const thick = (a: number) => {
  const k = along(a);
  return k < 0.62 ? mix(7.2, 6.9, k / 0.62) : mix(6.9, 3.2, (k - 0.62) / 0.38);
};
const out = (a: number) =>
  R + 5.5 * Math.max(0, (along(a) - 0.72) / 0.28) ** 1.5;

/** A spot on its body: `side` from -1, its edge toward the fighter, to 1. */
function skin(s: AuraStage, a: number, side: number, grow = 0): Pt {
  const r = thick(a),
    p = spot(s, a, out(a), r),
    // Square to the way it goes, as the camera sees it.
    [x, y] = [Math.cos(a) * s.flat, Math.sin(a)],
    long = Math.hypot(x, y);
  return {
    x: p.x + (x / long) * side * (r + grow),
    y: p.y + (y / long) * side * (r + grow),
  };
}
/** How much a fold faces the light: from above, a little left. */
function facing(s: AuraStage, a: number, side: number) {
  const [x, y] = [Math.cos(a) * s.flat, Math.sin(a)],
    long = Math.hypot(x, y);
  return (
    side * ((x / long) * -0.42 + (y / long) * -0.78) +
    Math.sqrt(Math.max(0, 1 - side * side)) * 0.42
  );
}
const paperAt = (k: number) =>
  k < 0.15
    ? lerpColor(PAPER.shade, PAPER.base, Math.max(0, (k + 0.6) / 0.75))
    : lerpColor(PAPER.base, PAPER.top, Math.min(1, (k - 0.15) / 0.65));

/** Its folds: the angles between them, evenly along it. */
const FOLDS = 27;
const foldAt = (i: number) => NECK + ((TAIL - NECK) * i) / FOLDS;
const isNear = (i: number) => Math.sin(foldAt(i + 0.5)) > 0;
const BANDS = [-1, -0.62, 0, 0.62, 1],
  /** A match shows less of the shading, and no more. */
  FEW_BANDS = [-1, -0.3, 1];

/** A scale's edge: how far along its fold, and how far to a side. */
const SCALE: Corner[] = [
    [0.1, -0.58],
    [0.6, -0.5],
    [0.9, -0.24],
    [1, 0.05],
    [0.9, 0.34],
    [0.6, 0.6],
    [0.1, 0.68],
  ],
  FEW_SCALE = [SCALE[0], SCALE[1], SCALE[3], SCALE[5], SCALE[6]];

/** Runs of folds on one side of the fighter, the farthest first. */
const RUNS: { near: boolean; from: number; to: number }[] = [];
for (let i = 0; i < FOLDS; i++) {
  const last = RUNS.at(-1);
  if (last && last.near === isNear(i)) last.to = i + 1;
  else RUNS.push({ near: isNear(i), from: i, to: i + 1 });
}
const edge = (
  s: AuraStage,
  from: number,
  to: number,
  side: number,
  grow = 0,
  step = 0.5,
) => {
  const n = Math.round((to - from) / step);
  return Array.from({ length: n + 1 }, (_, i) =>
    skin(s, foldAt(from + ((to - from) * i) / n), side, grow),
  );
};

function body(g: G, s: AuraStage, { from, to }: (typeof RUNS)[number]) {
  // The crest along its back: paper flames, one to every other fold.
  const crest = (grow: number, colors: { base: number; shade: number }) => {
    for (let i = from + 1; i < to - 0.5; i += 2) {
      if (Math.abs(Math.sin(foldAt(i))) < 0.12) continue;
      const a = foldAt(i),
        w = (TAIL - NECK) / FOLDS,
        r = thick(a),
        // Upright, but at the ring's two sides leaning out.
        side = Math.cos(a) ** 3,
        root = (by: number) => {
          const p = skin(s, a + by * w, 0);
          return {
            x: p.x + side * r * 0.5,
            y: p.y - r * (0.72 - 0.3 * Math.abs(side)),
          };
        },
        p = root(-0.95),
        q = root(0.95),
        tip = root(1.15),
        [x, y] = [side * r * 1.1, -r * (0.95 - 0.4 * Math.abs(side))],
        long = Math.hypot(x, y),
        base = Math.hypot(q.x - p.x, q.y - p.y) || 1,
        [bx, by] = [(q.x - p.x) / base, (q.y - p.y) / base];
      tip.x += x + (x / long) * grow * 1.6;
      tip.y += y + (y / long) * grow * 1.6;
      p.x -= bx * grow;
      p.y -= by * grow;
      q.x += bx * grow;
      q.y += by * grow;
      shape(g, [p, tip, q], grow ? CREST.ink : colors.base);
      if (!grow) shape(g, [root(0.1), tip, q], colors.shade);
    }
  };
  crest(1.4, CREST);
  const few = drawsTriangles(g),
    bands = few ? FEW_BANDS : BANDS,
    step = few ? 1 : 0.5;
  strip(
    g,
    edge(s, from, to, -1, 1.3, step),
    edge(s, from, to, 1, 1.3, step),
    PAPER.ink,
  );
  crest(0, CREST);
  if (!few) strip(g, edge(s, from, to, -1), edge(s, from, to, 1), PAPER.base);
  for (let i = from; i < to; i++)
    for (let b = 1; b < bands.length; b++) {
      const [lo, hi] = [bands[b - 1], bands[b]],
        [a0, a1] = [foldAt(i), foldAt(i + 1)],
        light =
          facing(s, (a0 + a1) / 2, (lo + hi) / 2) + (i % 2 ? 0.13 : -0.13);
      strip(
        g,
        [skin(s, a0, lo), skin(s, a1, lo)],
        [skin(s, a0, hi), skin(s, a1, hi)],
        paperAt(light),
      );
    }
  // A gold scale on every fold, each over the next one toward its tail.
  for (let i = to - 1; i >= from; i--) {
    const w = (TAIL - NECK) / FOLDS,
      scale = (by: number) =>
        (few ? FEW_SCALE : SCALE).map(([on, side]) =>
          skin(s, foldAt(i) + (on + (on > 0.2 ? by : 0)) * w, side * (1 + by)),
        );
    if (!few) shape(g, scale(0.16), PAPER.deep);
    shape(g, scale(0), i % 2 ? PAPER.scale : PAPER.lit);
  }
}

/** The way round its middle a tuft of paper flame ends its tail. */
const TUFT: Corner[][] = [
  // Each leaf starts as a point on the tail, so the tuft has no cut end.
  [
    [7, 0],
    [-5, -7],
    [-15, -11],
    [-9.5, -2.4],
  ],
  [
    [8, 0.4],
    [-9, -3.4],
    [-18.5, -2.5],
    [-9, 1.8],
  ],
  [
    [7, 1],
    [-6, 1],
    [-13, 5],
    [-4, 4.6],
  ],
];

/** Its head, laid on its tail, asleep. Drawn round the middle of its skull. */
const HEAD = 1.2;
function head(g: G, p: Pt, breath: number) {
  const few = drawsTriangles(g);
  const at = (x: number, y: number): Pt => ({
      x: p.x + x * HEAD,
      y: p.y + y * HEAD - breath,
    }),
    poly = (corners: Corner[], color: number) =>
      shape(g, put({ x: p.x, y: p.y - breath }, corners, HEAD), color),
    /** Paper points round it, longest behind. */
    mane = (grow: number, long: number, color: number, turn = 0) => {
      const N = few ? 9 : 13;
      for (let i = 0; i < N; i++) {
        const b = deg(118 + (i / (N - 1)) * 292 + turn),
          far = long + 3.4 * Math.max(0, -Math.cos(b)) + grow,
          to = (angle: number, r: number) =>
            at(Math.cos(angle) * r, Math.sin(angle) * r * 0.92 - 0.5);
        shape(g, [to(b - 0.3, 7), to(b, far), to(b + 0.3, 7)], color);
      }
    },
    horn = (side: number, grow: number, color: number) => {
      const root = at(side * 4.4, -6.4),
        mid = at(side * 7.6, -13),
        tip = at(side * 6.6, -19),
        prong = at(side * 12, -16.4);
      bar(g, root, mid, [1.5 + grow, 1.2 + grow], color);
      bar(g, mid, tip, [1.2 + grow, 0.5 + grow], color, grow);
      bar(g, mid, prong, [1.1 + grow, 0.4 + grow], color, grow);
    };
  mane(1.5, 14.4, CREST.ink);
  mane(0, 14, CREST.base);
  if (!few) mane(0, 11.4, CREST.shade, 11);
  for (const side of [-1, 1]) horn(side, 1.1, PAPER.ink);
  for (const side of [-1, 1]) horn(side, 0, CREAM.base);
  // Skull and muzzle: all the ink, then the paper.
  bead(g, at(0, 0), 11, PAPER.ink, { few: 9, high: 9.6 });
  bead(g, at(2, 4.8), 9.6, PAPER.ink, { few: 9, high: 6.4 });
  bead(g, at(0, 0), 9.8, PAPER.base, { few: 9, high: 8.4 });
  bead(g, at(-1.4, -3.2), 6.8, PAPER.lit, { few: 7, high: 4 });
  // Folds on its brow, a gold leaf between them.
  poly(
    [
      [-0.4, -8],
      [2.1, -4.8],
      [-0.2, -1.2],
      [-2.5, -4.8],
    ],
    PAPER.top,
  );
  bead(g, at(2, 4.8), 8.4, CREAM.shade, { few: 9, high: 5.2 });
  bead(g, at(1.8, 4), 7.8, CREAM.base, { few: 9, high: 4.2 });
  bead(g, at(0.6, 2.4), 4.4, CREAM.lit, { few: 5, high: 1.6 });
  for (const side of [-1, 1]) {
    // A nostril, a cheek, a shut eye and its lash.
    bead(g, at(2 + side * 2.2, 3), 0.8, PAPER.ink, { few: 4, high: 1 });
    bead(g, at(0.6 + side * 7.6, 3), 1.9, 0xff9b8a, { few: 5, high: 1.3 });
    const eye = [-2.3, -0.9, 0.9, 2.3].map((x, i) =>
      at(0.4 + side * 5 + x, -1.6 + (i === 1 || i === 2 ? 1.3 : 0)),
    );
    for (let i = 1; i < 4; i++)
      bar(g, eye[i - 1], eye[i], [0.7, 0.7], PAPER.ink, 0.3);
    bar(
      g,
      at(0.4 + side * 3, -4.6),
      at(0.4 + side * 7.2, -5),
      [0.8, 1.3],
      CREST.shade,
    );
  }
  // A paw tucked under its chin.
  bead(g, at(11.4, 9.4), 4.9, PAPER.ink, { few: 7, high: 3.9 });
  bead(g, at(11.4, 9.4), 3.7, PAPER.base, { few: 7, high: 2.7 });
  bead(g, at(10.8, 8.5), 2.3, PAPER.lit, { few: 5, high: 1.2 });
  for (const x of [8.8, 11.4, 14])
    bead(g, at(x, 11.7 - Math.abs(x - 11.4) * 0.2), 1.1, CREAM.base, {
      few: 4,
    });
  if (few) return;
  // Its smile.
  const smile = [
    at(-1.4, 6.3),
    at(0.4, 7.3),
    at(2, 6.6),
    at(3.6, 7.3),
    at(5.4, 6.3),
  ];
  for (let i = 1; i < 5; i++)
    bar(g, smile[i - 1], smile[i], [0.45, 0.45], PAPER.ink, 0.2);
}

const shades = still((g, s) => {
  // What it throws on the floor: a dark band a little to the right and down.
  const n = corners(g, 13),
    ring = (r: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const p = spot(s, (i / n) * TAU, r);
        return { x: p.x + 2, y: p.y + 1.6 };
      });
  strip(g, ring(R + 8), ring(R - 2), SHADE, 0.3);
});
const [far, near] = [false, true].map((which) =>
  still((g, s) => {
    for (const run of RUNS) if (run.near === which) body(g, s, run);
  }),
);
/** Where its tail ends, past its chin. */
const tuft = still((g, s) => {
  const p = skin(s, TAIL, 0);
  const all = (grow: number, colors: number[]) =>
    TUFT.forEach((leaf, i) =>
      shape(
        g,
        put(
          p,
          leaf.map(([x, y]) => [
            x + (x < 0 ? -grow : 0),
            y + Math.sign(y || 1) * (grow * (x > 0 ? 0 : 0.8)),
          ]),
        ),
        colors[i],
      ),
    );
  all(1.4, [CREST.ink, CREST.ink, CREST.ink]);
  all(0, [CREST.shade, CREST.base, CREST.shade]);
});

/** The light inside it, over the folds it shines through. */
function lightInside(s: AuraStage) {
  const turns = turnAt(s) / TAU;
  for (let i = 0; i < FOLDS; i++) {
    const a = foldAt(i + 0.5),
      k =
        passing((a - NECK) / TAU - turns, 0.17) +
        passing((a - NECK) / TAU - turns - 0.5, 0.17);
    if (k < 0.02) continue;
    const g = isNear(i) ? s.front : s.back;
    strip(
      g,
      [skin(s, foldAt(i), -0.72), skin(s, foldAt(i + 1), -0.72)],
      [skin(s, foldAt(i), 0.72), skin(s, foldAt(i + 1), 0.72)],
      LIGHT,
      0.86 * k * (i % 2 ? 1 : 0.8),
    );
  }
}

export function drawEmberDraftA(s: AuraStage) {
  shades(s.back, s);
  if (s.lavish)
    for (const half of [0, 0.5]) {
      const at = NECK + turnAt(s) + half * TAU,
        p = spot(s, at, R);
      glow(
        s.back,
        p,
        mix(23, 15, Math.abs(Math.cos(at))),
        0xffa733,
        0.7,
        s.flat,
      );
    }
  far(s.back, s);
  near(s.front, s);
  lightInside(s);
  tuft(s.front, s);
  const chin = spot(s, deg(130), R + 1, 16),
    breath = 0.5 + 0.5 * swing(s, 3000);
  head(s.front, chin, breath);
  // Each breath out carries a spark.
  if (s.lavish) {
    const k = (((s.t / 3000) % 1) + 1) % 1,
      up = Math.sin(Math.min(1, k * 1.25) * Math.PI);
    glint(
      s.front,
      { x: chin.x + 13 + k * 5, y: chin.y + 2 - k * 13 },
      3.4,
      up,
      LIGHT,
    );
  }
}
