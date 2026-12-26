import { TAU, hash, type G } from "../fx-kits";
import { fillBetween } from "../graphics-list/band-shape";
import type { Pt } from "../ultimate-fx/solids";
import { outTo } from "./shapes";

/** Floors that broke: what cracks run where, and how they are drawn. */

/** One crack in the floor, from its mouth to its tip. */
interface Crack {
  line: Pt[];
  /** How wide it gapes at its mouth (px). */
  wide: number;
}
/** A crack that runs `from` outward along `way`, `long` px, in sharp turns. */
function crackAlong(
  from: Pt,
  way: number,
  long: number,
  wide: number,
  seed: number,
): Crack {
  const steps = Math.max(3, Math.round(long / 20)),
    line = [from];
  let at = from;
  for (let i = 1; i <= steps; i++) {
    const turn = way + (i % 2 ? 1 : -1) * (0.15 + 0.5 * hash(seed + i * 4.3));
    at = outTo(at.x, at.y, long / steps, turn);
    line.push(at);
  }
  return { line, wide };
}
/** Fills cracks, each closing to a point at its tip. */
function fillCracks(g: G, cracks: Crack[], drop: number, grown = 1) {
  for (const { line, wide } of cracks) {
    const side = (way: number) =>
      line.map((p, i) => {
        const q = line[Math.min(i + 1, line.length - 1)],
          o = line[Math.max(i - 1, 0)],
          long = Math.hypot(q.x - o.x, q.y - o.y) || 1,
          half = (wide / 2) * grown * (1 - i / (line.length - 1)) * way;
        return {
          x: p.x - ((q.y - o.y) / long) * half,
          y: p.y + ((q.x - o.x) / long) * half,
        };
      });
    fillBetween(g, side(1), side(-1), drop);
  }
}
/** Where the arms of a star run: never evenly, and no two as long. */
const armsOf = (r: number, seed: number, count: number) =>
  Array.from({ length: count }, (_, i) => ({
    way: ((i + 0.75 * (hash(seed + i) - 0.5)) / count) * TAU,
    long: r * (0.42 + 0.44 * hash(seed + i * 3.1)),
  }));

/** Hair-thin forks out from (0, 0): the way a current ran. */
export function forks(r: number, seed: number, count: number): Crack[] {
  return armsOf(r, seed, count).flatMap(({ way, long }, i) => {
    const main = crackAlong({ x: 0, y: 0 }, way, long, 2.2, seed + i * 17),
      from = main.line[Math.floor(main.line.length / 2)],
      side = hash(seed + i * 9) < 0.5 ? 0.7 : -0.7;
    return [main, crackAlong(from, way + side, long * 0.4, 1.4, seed + i * 23)];
  });
}

/** A floor broken by a blow on (0, 0): what gapes, and the plates between. */
export interface Break {
  cracks: Crack[];
  plates: Pt[][];
}
export function broken(r: number, seed: number, count: number): Break {
  const arms = armsOf(r, seed, count),
    wide = 2.6 + r / 26,
    // The arms start where the blow was, off its middle, not all in one point.
    mains = arms.map(({ way, long }, i) =>
      crackAlong(
        outTo(0, 0, r * 0.1 * hash(seed + i * 2.7), way + 0.6),
        way,
        long,
        wide * (0.65 + 0.35 * hash(seed + i * 6)),
        seed + i * 17,
      ),
    ),
    // Where the plates broke off, across from arm to arm.
    bends = arms.map(({ way }, i) =>
      outTo(0, 0, r * (0.26 + 0.14 * hash(seed + i * 8)), way),
    ),
    plates: Pt[][] = [],
    across: Crack[] = [];
  arms.forEach((_, i) => {
    const next = (i + 1) % count;
    if (hash(seed + i * 5.9) < 0.3) return;
    plates.push([mains[i].line[0], bends[i], bends[next]]);
    across.push({ line: [bends[i], bends[next]], wide: wide * 0.7 });
  });
  const side = mains
    .filter((_, i) => i % 2 === 0)
    .map(({ line }, i) => {
      const from = line[Math.ceil(line.length / 2)],
        way = Math.atan2(from.y, from.x) + (i % 2 ? 0.9 : -0.9);
      return crackAlong(from, way, r * 0.24, wide * 0.5, seed + i * 29);
    });
  return { cracks: [...mains, ...across, ...side], plates };
}
/** Where along a long crack the short ones branch off, to either side in turn. */
const BRANCHES = [0.24, 0.48, 0.7];
/** The crack that runs down a strip, with a few short ones off its sides. */
export function longCrack(
  r: number,
  angle: number,
  long: number,
  seed: number,
): Crack[] {
  const main = crackAlong({ x: 0, y: 0 }, angle, long, 2.4 + r / 26, seed);
  // It wanders, but comes out where it should, whatever way it lies.
  const last = main.line[main.line.length - 1],
    off = {
      x: Math.cos(angle) * long - last.x,
      y: Math.sin(angle) * long - last.y,
    };
  main.line = main.line.map((p, i, { length }) => ({
    x: p.x + (off.x * i) / (length - 1),
    y: p.y + (off.y * i) / (length - 1),
  }));
  const twigs = BRANCHES.map((share, i) =>
    crackAlong(
      main.line[Math.round(share * (main.line.length - 1))],
      angle + (i % 2 ? 1 : -1) * (0.75 + 0.4 * hash(seed + i)),
      r * (0.75 + 0.45 * hash(seed + i * 5)),
      main.wide * 0.6,
      seed + i * 29,
    ),
  );
  return drawnIn([main, ...twigs], angle, r);
}
/** The same cracks, none further than `r` to the side of a strip along `angle`. */
function drawnIn(cracks: Crack[], angle: number, r: number): Crack[] {
  const cos = Math.cos(angle),
    sin = Math.sin(angle),
    off = (p: Pt) => p.y * cos - p.x * sin,
    most = Math.max(
      ...cracks.flatMap(({ line }) => line.map(off).map(Math.abs)),
    ),
    over = Math.max(0, 1 - r / most);
  return cracks.map(({ line, wide }) => ({
    wide,
    line: line.map((p) => ({
      x: p.x + sin * off(p) * over,
      y: p.y - cos * off(p) * over,
    })),
  }));
}
/** Cracks seen from above: the dark in them, and the light on their near lip. */
export function drawCracks(
  g: G,
  cracks: Crack[],
  ink: number,
  lip: number,
  alpha: number,
) {
  g.fillStyle(lip, 0.42 * alpha);
  fillCracks(g, cracks, 1.5);
  g.fillStyle(ink, 0.62 * alpha);
  fillCracks(g, cracks, 0);
}

/** The plates of a broken floor: some tipped to the light, some away. */
export function drawPlates(
  g: G,
  plates: Pt[][],
  ink: number,
  lip: number,
  alpha: number,
) {
  plates.forEach((plate, i) => {
    g.fillStyle(i % 2 ? ink : lip, (i % 2 ? 0.2 : 0.16) * alpha).fillPoints(
      plate,
      true,
    );
  });
}
