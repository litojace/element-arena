/**
 * What the Promenade is paved in: a runway of rose marble in long slabs,
 * gold in their seams, between two inlaid borders (the comic's own floor,
 * promenade-marble.ts, seen from its side); and the pale marble beside it.
 */
import {
  clamp01,
  hash01,
  mix,
  tone,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { marbleAt } from "../../../../comic/scenery/paint/promenade-marble";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import type { RoadLook } from "../trail-road";
import { LEAN } from "./way";

const ROSE = mix(PROM.marble, PROM.rose, 0.5);
/** A slab's length along the road, and how far apart the inlay's stones. */
const SLAB = 92,
  STONES = 23;
/** Where the border starts, across (-1 to 1). */
const BORDER = 0.74;
/** Half the runway's width here, near enough to size its lines. */
const HALF = 37;

/** A line `wide` units wide at `dist` from its middle, its edges soft. */
const line = (dist: number, wide: number) => clamp01(wide + 0.8 - dist);

/** A slab of `n`'s seam at `u` slabs along: how far from the nearest. */
const toSeam = (u: number, slab: number) => {
  const f = u - Math.floor(u);
  return Math.min(f, 1 - f) * slab;
};

function runwayAt(s: number, x: number, y: number, end: number): RGB {
  const across = Math.abs(s);
  const off = s * HALF;
  if (across > BORDER) {
    // The rose band, its cream diamonds, a gold fillet either side.
    const mid = ((1 + BORDER) / 2) * HALF;
    const half = ((1 - BORDER) / 2) * HALF;
    let col = marbleAt(x * 2, y * 3, 33, 0.7, PROM.roseDeep);
    const d =
      Math.abs((((((x - end) / STONES) % 1) + 1) % 1) - 0.5) * STONES * 0.42 +
      Math.abs(across * HALF - mid);
    col = mix(col, PROM.marbleLit, 0.9 * clamp01(3.1 - d));
    const fillet = Math.abs(Math.abs(across * HALF - mid) - half + 0.9);
    return mix(col, PROM.gold, line(fillet, 0.8));
  }
  const row = s < 0 ? 0 : 1;
  const u = (x + off * LEAN) / SLAB + row * 0.5;
  const id = hash01(Math.floor(u) * 3.1, row + 11);
  let col = marbleAt(x * 2.4, y * 4.4, 21 + row, id, ROSE);
  col = tone(col, (id - 0.5) * 0.14 + (0.4 - across) * 0.1);
  const seam = Math.max(line(toSeam(u, SLAB), 0.5), line(Math.abs(off), 0.4));
  return mix(col, PROM.gold, seam * 0.75);
}

/**
 * The runway: cut stone, so its edges run true. Its inlay is set out from
 * `end`, the picture's, which falls between two diamonds.
 */
export const runwayTo = (end: number): RoadLook => ({
  base: ROSE,
  shade: PROM.marbleDeep,
  wear: 0,
  at: (s, x, y) => runwayAt(s, x, y, end),
  litter: () => {},
});

/** The pale slabs beside it, deeper toward the eye, `off` units from it. */
export function pavingAt(off: number, x: number, y: number): RGB {
  const near = off > 0;
  const v = Math.abs(off) / (near ? 30 : 22);
  const row = Math.floor(v);
  const u = (x + off * LEAN) / 74 + row * 0.5;
  const id = hash01(Math.floor(u) * 1.7, row * 3 + (near ? 5 : 41));
  let col = marbleAt(x * 2.2, y * 4, near ? 61 : 63, id);
  if ((Math.floor(u) + row) % 2) col = mix(col, PROM.marbleMid, 0.5);
  const seam = Math.max(
    line(toSeam(u, 74), 0.45),
    line(toSeam(v, near ? 30 : 22), 0.4),
  );
  return mix(col, PROM.gold, seam * 0.5);
}
