import { TAU, hash, type G } from "../fx-kits";
import { fillBetween } from "../graphics-list/band-shape";
import { StillDrawings } from "../graphics-list/still-drawings";
import { rounded, thinned } from "../ultimate-fx/rounded";
import { SQ, onRing, type Pt } from "../ultimate-fx/solids";
import { drawSoot, sootOf } from "../ultimate-fx/soot";

/**
 * The shapes marks are made of, each round (0, 0) on the floor. None is an
 * ellipse: a real mark is torn, and no two in a row are torn the same way.
 */

/** Each shape is cut this many ways; the marks take them in turn. */
export const WAYS = 4;
/** What nobody misses of an outline (px). */
const UNSEEN = 0.25;

const drawn = new StillDrawings<string>(96);
/**
 * Paints a shape that is the same from frame to frame: worked out the first
 * time `name` is put, and from then on only laid in its place. The name says
 * what it is, which way it is cut and how large.
 */
export function lay(
  g: G,
  name: string,
  at: Pt,
  alpha: number,
  draw: (g: G, alpha: number) => void,
  grown = 1,
) {
  drawn.put(g, name, at.x, at.y, alpha, draw, { wider: grown, higher: grown });
}

/** A torn outline that reaches `r` at its furthest. */
export function torn(r: number, seed: number, points = 12, rough = 0.45): Pt[] {
  return thinned(
    rounded(
      Array.from({ length: points }, (_, i) =>
        onRing(
          0,
          0,
          r * (1 - rough * hash(seed + i * 3.7)),
          ((i + 0.6 * (hash(seed + i * 1.9) - 0.5)) / points) * TAU,
        ),
      ),
    ),
    UNSEEN,
  );
}

/** A patch without an edge: thin where it ends, `dark` in its middle. */
export function softPatch(
  g: G,
  r: number,
  seed: number,
  color: number,
  dark: number,
  alpha: number,
) {
  const layers = 5,
    // As dark as asked where all of them lie on each other.
    each = 1 - (1 - dark) ** (1 / layers);
  drawSoot(
    g,
    sootOf(
      Array.from({ length: layers }, (_, n) =>
        torn(r * (1 - 0.15 * n), seed + n * 31),
      ),
      Array.from({ length: layers }, () => each),
    ),
    color,
    alpha,
  );
}

/** Splashed matter: a body with fingers, and drops thrown off round it. */
export function splash(
  g: G,
  r: number,
  seed: number,
  color: number,
  alpha: number,
) {
  const body = rounded(
    Array.from({ length: 18 }, (_, i) =>
      onRing(
        0,
        0,
        r *
          (i % 2
            ? 0.5 + 0.12 * hash(seed + i)
            : 0.62 + 0.3 * hash(seed + i * 5)),
        ((i + 0.5 * (hash(seed + i * 2.3) - 0.5)) / 18) * TAU,
      ),
    ),
  );
  g.fillStyle(color, alpha).fillPoints(thinned(body, UNSEEN), true);
  for (let i = 0; i < 5; i++) {
    const size = r * (0.03 + 0.045 * hash(seed + i * 7)),
      at = onRing(
        0,
        0,
        r * (0.86 + 0.1 * hash(seed + i * 11)) - size,
        ((i + 0.7 * hash(seed + i * 13)) / 5) * TAU,
      );
    g.fillEllipse(at.x, at.y, size * 2.2, size * 1.7, 10);
  }
}

/** One crack in the floor, from its mouth to its tip. */
interface Crack {
  line: Pt[];
  /** How wide it gapes at its mouth (px). */
  wide: number;
}
/** A crack that runs `from` outward along `way`, `long` px, wandering. */
function crackAlong(
  from: Pt,
  way: number,
  long: number,
  wide: number,
  seed: number,
): Crack {
  const steps = Math.max(3, Math.round(long / 13)),
    line = [from];
  let at = from;
  for (let i = 1; i <= steps; i++) {
    const turn = way + (hash(seed + i * 4.3) - 0.5) * 1.15;
    at = onRing(at.x, at.y, long / steps, turn);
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
/** The cracks of a blow that came down on (0, 0), `arms` of them. */
export function starCracks(r: number, seed: number, arms: number): Crack[] {
  const wide = 1.8 + r / 34;
  return Array.from({ length: arms }, (_, i) => {
    const way = ((i + 0.55 * (hash(seed + i) - 0.5)) / arms) * TAU,
      long = r * (0.55 + 0.33 * hash(seed + i * 3.1)),
      main = crackAlong(
        onRing(0, 0, r * 0.05, way),
        way,
        long,
        wide,
        seed + i * 17,
      ),
      // Every other one forks.
      fork = main.line[Math.floor(main.line.length / 2)];
    return i % 2
      ? [main]
      : [
          main,
          crackAlong(
            fork,
            way + (hash(seed + i * 9) < 0.5 ? 0.75 : -0.75),
            long * 0.36,
            wide * 0.55,
            seed + i * 23,
          ),
        ];
  }).flat();
}
/** The crack that runs down a strip, with short ones off both its sides. */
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
  const sides = main.line
    .slice(1, -1)
    .filter((_, i) => i % 2 === 0)
    .map((p, i) =>
      crackAlong(
        p,
        angle + (i % 2 ? 1 : -1) * (0.7 + 0.5 * hash(seed + i)),
        r * (0.4 + 0.4 * hash(seed + i * 5)),
        1.6 + r / 40,
        seed + i * 29,
      ),
    );
  return drawnIn([main, ...sides], angle, r);
}
/** The same cracks, none further than `r` to the side of a strip along `angle`. */
function drawnIn(cracks: Crack[], angle: number, r: number): Crack[] {
  const cos = Math.cos(angle),
    sin = Math.sin(angle),
    off = (p: Pt) => (p.y * cos - p.x * sin) / SQ,
    most = Math.max(
      ...cracks.flatMap(({ line }) => line.map(off).map(Math.abs)),
    ),
    over = Math.max(0, 1 - r / most);
  return cracks.map(({ line, wide }) => ({
    wide,
    line: line.map((p) => ({
      x: p.x + sin * off(p) * SQ * over,
      y: p.y - cos * off(p) * SQ * over,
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
