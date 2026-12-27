import { lerpColor, mix } from "../fx-timing";
import {
  drawsTriangles,
  passing,
  put,
  shape,
  strip,
  TAU,
  turnAt,
  type AuraStage,
  type Corner,
  type G,
  type Pt,
} from "./aura-kit";
import { pathRound } from "./body-path";
import { CREST, LIGHT, PAPER } from "./dragon-paper";
import { still } from "./still-part";

/**
 * The paper dragon's body, all the way round the fighter: folded paper with a
 * scale on every fold, a crest along its back, a tuft at its tail's end, and
 * the light that wanders inside it. A place on it is `k`, 0 at its neck to 1
 * at its tail's end.
 */
export const deg = (d: number) => (d / 180) * Math.PI;
/** Its body, from its neck back round the fighter to its tail's end under its
 *  chin, in angles of the ring. */
export const NECK = deg(146);
const TAIL = NECK + deg(344);
/** How far out it lies. */
export const R = 53;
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
    step = few ? 1 : 0.25;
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

/** Its far half and its near one. */
export const [farBody, nearBody] = [false, true].map((which) =>
  still((g, s) => {
    for (const run of runsOf(s)) if (run.near === which) body(g, s, run);
  }),
);
/** Where its tail ends, past its chin. */
export const tailTuft = still((g, s) => {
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
export function lightInside(s: AuraStage) {
  const turns = turnAt(s) / TAU,
    step = drawsTriangles(s.back) ? 1 : 0.25;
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
