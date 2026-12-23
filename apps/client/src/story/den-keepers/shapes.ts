/**
 * The fighters' drawings as numbers (docs/den-keepers.md, "Between the
 * fighters"), worked out once a stage: a grid of what they cover, and where
 * each begins from the top. Hundreds of places are held against them in the
 * very frame friends come in, so each place only looks things up.
 */
import type { Box } from "./rooms/types";
import type { Figure, Sight } from "./sight";

/** Units between two points of the grid. */
const FINE = 3;
/** One part of a fighter, an ear or a wing: 2 is an ellipse, more squarer. */
const SQUARE = 2.4;

export interface Shape {
  box: Box;
  /** How high up its drawing begins at `x`; Infinity: not there. */
  topAt: (x: number) => number;
}
export interface Shapes {
  each: readonly Shape[];
  /** Whether a fighter is drawn at (x, y). */
  at: (x: number, y: number) => boolean;
}

/** The part's half height at `x`; 0: beside it. */
function halfAt([x0, y0, x1, y1]: Box, x: number) {
  const across = Math.abs((2 * x - x0 - x1) / (x1 - x0)) ** SQUARE;
  return across < 1 ? ((y1 - y0) / 2) * (1 - across) ** (1 / SQUARE) : 0;
}

const aroundAll = (parts: readonly Box[]): Box => [
  Math.min(...parts.map((p) => p[0])),
  Math.min(...parts.map((p) => p[1])),
  Math.max(...parts.map((p) => p[2])),
  Math.max(...parts.map((p) => p[3])),
];

function shapesOf(fighters: readonly Figure[]): Shapes {
  const drawn = fighters.filter((f) => f.parts.length);
  if (!drawn.length) return { each: [], at: () => false };
  const boxes = drawn.map((f) => aroundAll(f.parts)),
    [left, top, right, bottom] = aroundAll(boxes),
    wide = Math.ceil((right - left) / FINE) + 1,
    tall = Math.ceil((bottom - top) / FINE) + 1,
    grid = new Uint8Array(wide * tall),
    column = (x: number) => Math.round((x - left) / FINE);
  const each = drawn.map(({ parts }, k): Shape => {
    const tops = new Float32Array(wide).fill(Infinity);
    for (const p of parts)
      for (let i = column(p[0]); i <= column(p[2]); i++) {
        const half = halfAt(p, left + i * FINE),
          middle = (p[1] + p[3]) / 2;
        if (!half) continue;
        tops[i] = Math.min(tops[i], middle - half);
        const from = Math.ceil((middle - half - top) / FINE),
          to = Math.floor((middle + half - top) / FINE);
        for (let j = from; j <= to; j++) grid[j * wide + i] = 1;
      }
    return { box: boxes[k], topAt: (x) => tops[column(x)] ?? Infinity };
  });
  return {
    each,
    at: (x, y) =>
      x > left &&
      x < right &&
      y > top &&
      y < bottom &&
      grid[Math.round((y - top) / FINE) * wide + column(x)] === 1,
  };
}

const known = new WeakMap<Sight, Shapes>();
export function shapesIn(sight: Sight): Shapes {
  let shapes = known.get(sight);
  if (!shapes) known.set(sight, (shapes = shapesOf(sight.fighters)));
  return shapes;
}
