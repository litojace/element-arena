import { lerpColor, mix } from "../fx-timing";
import {
  drawsTriangles,
  glint,
  glow,
  nearness,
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
import { pathRound } from "./ember-path";
import { bead } from "./round";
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
/** How thick it is `k` of the way from its neck to its tail's end. */
const thick = (k: number) =>
  k < 0.62 ? mix(7.2, 6.9, k / 0.62) : mix(6.9, 3.2, (k - 0.62) / 0.38);
/** Its tail comes round outside its neck. */
const way = pathRound(NECK, TAIL, (a) => {
  const k = (a - NECK) / (TAIL - NECK);
  return R + 5.5 * Math.max(0, (k - 0.72) / 0.28) ** 1.5;
});

/** A spot on its body: `side` from -1, its edge toward the fighter, to 1. */
function skin(s: AuraStage, k: number, side: number, grow = 0): Pt {
  const r = thick(k),
    { x, y, out } = way(s.flat, k);
  return {
    x: s.x + x + out.x * side * (r + grow),
    y: s.y + y - r + out.y * side * (r + grow),
  };
}
/** How much a fold faces the light: from above, a little left. */
function facing(s: AuraStage, k: number, side: number) {
  const { out } = way(s.flat, k);
  return (
    side * (out.x * -0.42 + out.y * -0.78) +
    Math.sqrt(Math.max(0, 1 - side * side)) * 0.42
  );
}
const paperAt = (k: number) =>
  k < 0.15
    ? lerpColor(PAPER.shade, PAPER.base, Math.max(0, (k + 0.6) / 0.75))
    : lerpColor(PAPER.base, PAPER.top, Math.min(1, (k - 0.15) / 0.65));

/** Its folds, evenly along it. */
const FOLDS = 24;
const foldAt = (i: number) => i / FOLDS;
const isNear = (s: AuraStage, i: number) => way(s.flat, foldAt(i + 0.5)).near;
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
  FEW_SCALE = [SCALE[0], SCALE[2], SCALE[4], SCALE[6]];

interface Run {
  near: boolean;
  from: number;
  to: number;
}
/** Runs of folds on one side of the fighter. */
function runsOf(s: AuraStage) {
  const runs: Run[] = [];
  for (let i = 0; i < FOLDS; i++) {
    const last = runs.at(-1),
      near = isNear(s, i);
    if (last && last.near === near) last.to = i + 1;
    else runs.push({ near, from: i, to: i + 1 });
  }
  return runs;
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

/** One paper flame of the crest, growing out of its back `k` along: rooted
 *  inside the body, which is drawn over it. */
function flame(g: G, s: AuraStage, k: number, grow: number) {
  const { out } = way(s.flat, k),
    r = thick(k),
    // Its back is its upper edge: the far side's outer one, the near inner.
    up = out.y > 0 ? -1 : 1,
    [x, y] = [out.x * up * 0.5, out.y * up * 0.5 - 0.5],
    long = Math.hypot(x, y),
    rise = { x: x / long, y: y / long },
    // Toward its tail.
    on = { x: -out.y, y: out.x },
    middle = skin(s, k, 0),
    at = (high: number, along: number): Pt => ({
      x: middle.x + rise.x * high + on.x * along,
      y: middle.y + rise.y * high + on.y * along,
    }),
    size = (r / 7) * (drawsTriangles(g) ? 1.25 : 1),
    foot = r * 0.6,
    top = r + (7.6 + grow * 1.7) * size,
    [front, back] = [-(4 + grow) * size, (3.4 + grow) * size],
    tip = at(top, 4.6 * size);
  shape(
    g,
    [at(foot, front), at(r + 3.4 * size, front * 0.72), tip, at(foot, back)],
    grow ? CREST.ink : CREST.base,
  );
  if (!grow && !drawsTriangles(g))
    shape(g, [at(foot, 0.2), tip, at(foot, back)], CREST.shade);
}
/** The crest along its back, but where its back turns to or from the camera:
 *  there it would be seen edge on. */
function crest(g: G, s: AuraStage, { from, to }: Run, grow: number) {
  // A match shows every other one, a little larger.
  const few = drawsTriangles(g);
  for (let i = few ? from + (from % 2) : from; i < to; i += few ? 2 : 1) {
    const k = foldAt(i + 0.5);
    if (k > 0.06 && k < 0.93 && Math.abs(way(s.flat, k).out.y) > 0.78)
      flame(g, s, k, grow);
  }
}

function body(g: G, s: AuraStage, run: Run) {
  const { from, to } = run;
  crest(g, s, run, 1.3);
  const few = drawsTriangles(g),
    bands = few ? FEW_BANDS : BANDS,
    step = few ? 1 : 0.2;
  // Its outline: whole in the menus, in a match only what shows of it.
  const inked = (side: number, other: number, over: number) =>
    strip(
      g,
      edge(s, from, to, side, 1.3, step),
      edge(s, from, to, other, over, step),
      PAPER.ink,
    );
  if (few) for (const side of [-1, 1]) inked(side, side, -0.4);
  else inked(-1, 1, 1.3);
  crest(g, s, run, 0);
  if (!few) strip(g, edge(s, from, to, -1), edge(s, from, to, 1), PAPER.base);
  for (let i = from; i < to; i++)
    for (let b = 1; b < bands.length; b++) {
      const [lo, hi] = [bands[b - 1], bands[b]],
        [a0, a1] = [foldAt(i), foldAt(i + 1)],
        light =
          facing(s, (a0 + a1) / 2, (lo + hi) / 2) + (i % 2 ? 0.13 : -0.13);
      strip(
        g,
        edge(s, i, i + 1, lo, 0, step),
        edge(s, i, i + 1, hi, 0, step),
        paperAt(light),
      );
    }
  // A gold scale on every fold, each over the next one toward its tail.
  for (let i = to - 1; i >= from; i--) {
    const w = 1 / FOLDS,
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
      const N = few ? 7 : 13;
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
  if (!few) bead(g, at(0.6, 2.4), 4.4, CREAM.lit, { high: 1.6 });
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
  if (few) return;
  // What a match is too small to show: its toes, and its smile.
  bead(g, at(10.8, 8.5), 2.3, PAPER.lit, { high: 1.2 });
  for (const x of [8.8, 11.4, 14])
    bead(g, at(x, 11.7 - Math.abs(x - 11.4) * 0.2), 1.1, CREAM.base, {});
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
  const n = drawsTriangles(g) ? 9 : 26,
    ring = (r: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const p = spot(s, (i / n) * TAU, r);
        return { x: p.x + 2, y: p.y + 1.6 };
      });
  strip(g, ring(R + 8), ring(R - 2), SHADE, 0.3);
});
const [far, near] = [false, true].map((which) =>
  still((g, s) => {
    for (const run of runsOf(s)) if (run.near === which) body(g, s, run);
  }),
);
/** Where its tail ends, past its chin. */
const tuft = still((g, s) => {
  const p = skin(s, 1, 0);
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
  const turns = turnAt(s) / TAU,
    step = drawsTriangles(s.back) ? 1 : 0.2;
  for (let i = 0; i < FOLDS; i++) {
    const a = foldAt(i + 0.5),
      k = passing(a - turns, 0.13) + passing(a - turns - 0.5, 0.13);
    if (k < 0.02) continue;
    const g = isNear(s, i) ? s.front : s.back;
    strip(
      g,
      edge(s, i, i + 1, -0.72, 0, step),
      edge(s, i, i + 1, 0.72, 0, step),
      LIGHT,
      0.86 * k * (i % 2 ? 1 : 0.8),
    );
  }
}

export function drawEmberDraftA(s: AuraStage) {
  shades(s.back, s);
  // The light falls on the floor in front of it, as each of its two comes by.
  if (s.lavish)
    for (const half of [0, 0.5]) {
      const at = NECK + turnAt(s) + half * TAU,
        k = nearness(at);
      if (k > 0.02)
        glow(
          s.back,
          spot(s, at, R),
          mix(10, 19, k),
          0xffa733,
          0.75 * k,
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
