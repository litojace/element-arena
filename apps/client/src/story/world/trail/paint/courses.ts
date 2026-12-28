/**
 * How laid stone lies on a trail: flags in rows across the ground, bigger
 * toward the eye, and a road's setts in courses across its width. Only
 * where each stone is and how near its edge a point lies; a place's own
 * cover and road give them their colour.
 */
import { fbm, hash01 } from "../../../comic/scenery/paint/brush";
import { HORIZON_Y } from "./trail-camera";

/** How a place's flags are cut. */
export interface FlagCut {
  /** Rows: the more, the shallower each. */
  rows: number;
  /** A flag's width at a row's depth, and the least it can be. */
  wide: number;
  least: number;
  /** How far its joints stray from straight: worn stone 1, steel 0. */
  stray?: number;
  seed: number;
}

/** The flag at (x, y): its row, its own number there, how far its edge is. */
export function flagAt(x: number, y: number, cut: FlagCut) {
  const { seed, stray = 1 } = cut;
  const deep = y - HORIZON_Y;
  const wander = (fbm(x / 60, y / 18, seed, 2) - 0.5) * 0.24 * stray;
  const rows = Math.log(deep) * cut.rows + wander;
  const row = Math.floor(rows),
    v = rows - row;
  // One width to a row: a flag's sides stand square to the road.
  const wide = cut.least + cut.wide * Math.exp((row + 0.5) / cut.rows);
  const run = x / wide + hash01(row, seed + 1) * 7 + wander * 0.6;
  const cell = Math.floor(run);
  const joint = (n: number) =>
    n + (hash01(n * 1.9, row + seed + 2) - 0.5) * 0.44;
  const own =
    run < joint(cell) ? cell - 1 : run >= joint(cell + 1) ? cell + 1 : cell;
  const edge = Math.min(
    run - joint(own),
    joint(own + 1) - run,
    v * 0.6,
    (1 - v) * 0.6,
  );
  return { row, own, edge };
}

/** A sett's length along the road, and how many lie across it. */
const SETT = 17;
const COURSES = 6;

/** The sett at `s` (-1..1) across the road: its number, course and edge. */
export function settAt(s: number, x: number) {
  const v = ((s + 1) / 2) * COURSES + (fbm(x / 70, s, 51, 2) - 0.5) * 0.3;
  const row = Math.floor(v);
  const u = x / SETT + (row % 2) * 0.5 + (hash01(row, 52) - 0.5) * 0.3;
  const n = Math.floor(u);
  const edge = Math.min((u - n) * 1.5, (n + 1 - u) * 1.5, v - row, row + 1 - v);
  return { n, row, edge };
}
