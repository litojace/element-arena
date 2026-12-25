import { WATER } from "../fx-bits/water";
import { TAU, hash, type G } from "../fx-kits";
import { SmoothLine } from "../graphics-list/smooth-line";
import type { Lane } from "./lane";

/** Points along each loop. */
const EACH = 8;

/** Rows of foam left on wet floor, one every `step` along the lane. */
export interface Lace {
  /** Loops across it. */
  cells: number;
  step: number;
  width: number;
  /** Which loops have run dry. */
  seed: number;
}

/**
 * How far along the lane each point of row `i` lies. Each row bends against
 * the next, so together they are the net that a wave leaves on sand.
 */
function bends(cells: number, step: number, i: number) {
  const along = new Float64Array(cells * (EACH + 1));
  for (let c = 0; c < cells; c++)
    for (let m = 0; m <= EACH; m++) {
      const s = (c * EACH + m) / (cells * EACH),
        bend =
          Math.cos(s * cells * TAU + (i % 2) * Math.PI) *
          step *
          (0.3 + 0.24 * hash(i * 3.7 + c));
      along[c * (EACH + 1) + m] =
        (i + 0.5) * step +
        bend +
        4 * Math.sin(m * 1.3 + i * 2.7) +
        9 * Math.sin(s * 9 + i);
    }
  return along;
}
/** They never change: worked out once a row, for as long as a court is. */
const kept = new Map<string, Float64Array>();
function bendsOf({ cells, step }: Lace, i: number) {
  const name = `${cells} ${step} ${i}`;
  let row = kept.get(name);
  if (!row) kept.set(name, (row = bends(cells, step, i)));
  return row;
}

const line = new SmoothLine();
/** Row `i` of it, `half` to each side of the lane's middle. */
export function foamLace(
  g: G,
  lace: Lace,
  l: Lane,
  i: number,
  half: number,
  alpha: number,
) {
  const along = bendsOf(lace, i),
    { cells, width, seed } = lace;
  g.fillStyle(WATER.foam, alpha);
  for (let c = 0; c < cells; c++) {
    // Broken where it has run dry.
    if (hash(i * 7.3 + c * 3.1 + seed) < 0.25) continue;
    line.begin();
    for (let m = 0; m <= EACH; m++) {
      const u = along[c * (EACH + 1) + m],
        across = (((c * EACH + m) / (cells * EACH)) * 2 - 1) * half;
      line.add(l.x + l.dx * u - l.dy * across, l.y + l.dy * u + l.dx * across);
    }
    line.fill(g, width);
  }
}
