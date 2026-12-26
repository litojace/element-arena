import { TAU, hash, type G } from "../fx-kits";
import { BandShape, fillBetween } from "../graphics-list/band-shape";
import { StillDrawings } from "../graphics-list/still-drawings";
import { thinned } from "../ultimate-fx/rounded";
import { SQ, onRing, type Pt } from "../ultimate-fx/solids";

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

/** The waves an outline is made of: how many times round, and how deep. */
const WAVES = [
  [2, 0.3],
  [3, 0.27],
  [5, 0.2],
  [7, 0.13],
  [11, 0.1],
] as const;
/**
 * How far out a torn outline lies at angle `a`, as a share of its furthest:
 * waves over one another, so it has bays and tongues and never a rhythm.
 */
function reachAt(a: number, seed: number, rough: number) {
  const wave = WAVES.reduce(
    (sum, [times, deep], n) =>
      sum + deep * Math.sin(a * times + TAU * hash(seed + n * 7.3)),
    0,
  );
  return 1 - rough * (0.5 + wave / 2);
}

/** A torn outline that reaches `r` at its furthest. */
export function torn(r: number, seed: number, rough = 0.45, points = 40): Pt[] {
  return thinned(
    Array.from({ length: points }, (_, i) => {
      const a = (i / points) * TAU;
      return onRing(0, 0, r * reachAt(a, seed, rough), a);
    }),
    UNSEEN,
  );
}

/** A soft patch's rings from its edge in: how far out, and how dark there. */
const RINGS = [
  [1, 0],
  [0.8, 0.34],
  [0.55, 0.8],
  [0.3, 1],
] as const;
const AROUND = 28;
const band = new BandShape();
/** One point every way round (0, 0), the first again at the end. */
const allRound = (point: (a: number) => Pt) =>
  Array.from({ length: AROUND + 1 }, (_, i) =>
    point(((i % AROUND) / AROUND) * TAU),
  );

/** A patch with no edge to it: nothing where it ends, `dark` in its middle. */
export const softPatch = (
  g: G,
  r: number,
  seed: number,
  color: number,
  dark: number,
  alpha: number,
) =>
  softFill(
    g,
    allRound((a) => onRing(0, 0, r * reachAt(a, seed, 0.42), a)),
    color,
    dark,
    alpha,
  );

/** The outline `out` (`allRound`) filled as `softPatch` is. */
export function softFill(
  g: G,
  out: Pt[],
  color: number,
  dark: number,
  alpha: number,
) {
  const at = (share: number) => share * dark * alpha;
  RINGS.slice(1).forEach(([inner, share], n) => {
    const [outer, outerShare] = RINGS[n];
    band.begin();
    for (const p of out)
      band.add(p.x * outer, p.y * outer, p.x * inner, p.y * inner);
    // The plain style first: Phaser's Canvas renderer knows no other.
    g.fillStyle(color, (at(outerShare) + at(share)) / 2);
    g.fillGradientStyle(
      color,
      color,
      color,
      color,
      at(outerShare),
      at(outerShare),
      at(share),
      at(share),
    );
    band.fill(g);
  });
  const [middle] = RINGS[RINGS.length - 1];
  g.fillStyle(color, dark * alpha).fillPoints(
    out.slice(0, AROUND).map((p) => ({ x: p.x * middle, y: p.y * middle })),
    true,
  );
}

/** A cone on the floor, from its tip. */
export interface Cone {
  x: number;
  y: number;
  /** How far out it reaches, which way, and how far to either side. */
  r: number;
  angle: number;
  spread: number;
}
/** The middle of a cone: as much of it before as behind. */
export function middleOfCone({ x, y, r, angle, spread }: Cone): Pt {
  const out = (2 / 3) * r * (Math.sin(spread) / spread);
  return { x: x + Math.cos(angle) * out, y: y + Math.sin(angle) * out };
}
/** A torn outline inside a cone, round the cone's own middle. */
export function tornCone(cone: Cone, seed: number, rough = 0.3): Pt[] {
  const { x, y, r, angle, spread } = cone,
    middle = middleOfCone(cone),
    out = Math.hypot(middle.x - x, middle.y - y),
    side = out * Math.sin(spread),
    // From the middle to the cone's nearest edge that way.
    edge = (off: number) =>
      Math.min(
        Math.sqrt(r ** 2 - (out * Math.sin(off)) ** 2) - out * Math.cos(off),
        ...[Math.sin(off - spread), -Math.sin(off + spread)]
          .filter((nears) => nears > 1e-6)
          .map((nears) => side / nears),
      );
  return allRound((a) => {
    const far = edge(a - angle) * reachAt(a, seed, rough);
    return { x: Math.cos(a) * far, y: Math.sin(a) * far };
  });
}

/** Spilt matter: a body with bays and tongues, and a few drops beside it. */
export function splash(
  g: G,
  r: number,
  seed: number,
  color: number,
  alpha: number,
) {
  g.fillStyle(color, alpha).fillPoints(torn(r * 0.9, seed, 0.62), true);
  for (let i = 0; i < 4; i++) {
    const size = r * (0.03 + 0.05 * hash(seed + i * 7)),
      a = TAU * hash(seed + i * 13),
      from = 0.9 * reachAt(a, seed, 0.62) + 0.06,
      at = onRing(0, 0, Math.min(r * from + size, r - size), a);
    g.fillEllipse(at.x, at.y, size * 2.2, size * 1.7, 10);
  }
}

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
        onRing(0, 0, r * 0.1 * hash(seed + i * 2.7), way + 0.6),
        way,
        long,
        wide * (0.65 + 0.35 * hash(seed + i * 6)),
        seed + i * 17,
      ),
    ),
    // Where the plates broke off, across from arm to arm.
    bends = arms.map(({ way }, i) =>
      onRing(0, 0, r * (0.26 + 0.14 * hash(seed + i * 8)), way),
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
        way = Math.atan2(from.y / SQ, from.x) + (i % 2 ? 0.9 : -0.9);
      return crackAlong(from, way, r * 0.24, wide * 0.5, seed + i * 29);
    });
  return { cracks: [...mains, ...across, ...side], plates };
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
