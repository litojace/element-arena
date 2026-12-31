/**
 * The pieces Terradon's stone breaks into: each point of it belongs to the
 * nearest of a few middles, and the breaks between them run rough. Two
 * neighbours share one edge, so the pieces fill the stone with no gap.
 */
import { POKED, TALL, WIDE, type Point } from "./frame";

export interface Piece {
  outline: readonly Point[];
  middle: Point;
}

/** Their middles, in the order they let go: from where you poked it, round to
 *  the back. */
const MIDDLES: readonly (readonly [number, number])[] = [
  [100, 370],
  [225, 330],
  [170, 215],
  [150, 500],
  [320, 455],
  [355, 300],
  [300, 130],
  [440, 90],
  [470, 480],
  [500, 230],
  [540, 370],
  [620, 160],
  [660, 330],
  [650, 500],
];
/** How far a break strays from straight, of its own length. */
const ROUGH = 0.09;

/** A number in -1 to 1 that is always the same for the same edge. */
const strayOf = (a: Point, b: Point, k: number) => {
  const v =
    Math.sin((a.x + b.x) * 12.9898 + (a.y + b.y) * 78.233 + k * 37.7) * 43758.5;
  return 2 * (v - Math.floor(v)) - 1;
};

/** `outline` cut to the side of the line halfway to `to` that `from` is on. */
function nearer(outline: Point[], from: Point, to: Point): Point[] {
  const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  const side = (p: Point) =>
    (p.x - mid.x) * (to.x - from.x) + (p.y - mid.y) * (to.y - from.y);
  return outline.flatMap((p, i) => {
    const q = outline[(i + 1) % outline.length],
      a = side(p),
      b = side(q),
      k = a / (a - b);
    const cut = { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k };
    return [...(a <= 0 ? [p] : []), ...(a * b < 0 ? [cut] : [])];
  });
}

/** An edge broken into rough steps: the same way whichever end it is from. */
function roughened(a: Point, b: Point, k = 0): Point[] {
  const long = Math.hypot(b.x - a.x, b.y - a.y);
  if (long < 26) return [a];
  const first = a.x < b.x || (a.x === b.x && a.y < b.y);
  const [p, q] = first ? [a, b] : [b, a];
  const off = strayOf(p, q, k) * ROUGH * long;
  const mid = {
    x: (a.x + b.x) / 2 - ((q.y - p.y) / long) * off,
    y: (a.y + b.y) / 2 + ((q.x - p.x) / long) * off,
  };
  return [...roughened(a, mid, k + 1), ...roughened(mid, b, k + 1)];
}

/** The same corner, found from two pieces, to the same tenth. */
const settled = ({ x, y }: Point) => ({
  x: Math.round(x * 10) / 10,
  y: Math.round(y * 10) / 10,
});

export const PIECES: readonly Piece[] = MIDDLES.map(([x, y], i) => {
  const middle = { x, y };
  let outline: Point[] = [
    { x: -20, y: -20 },
    { x: WIDE + 20, y: -20 },
    { x: WIDE + 20, y: TALL + 20 },
    { x: -20, y: TALL + 20 },
  ];
  MIDDLES.forEach(([ox, oy], j) => {
    if (j !== i) outline = nearer(outline, middle, { x: ox, y: oy });
  });
  const corners = outline.map(settled);
  return {
    middle,
    outline: corners.flatMap((p, k) =>
      roughened(p, corners[(k + 1) % corners.length]),
    ),
  };
});

/** The breaks, in short strokes, each as far as it is from your poke. */
export const BREAKS = PIECES.flatMap(({ outline }) =>
  outline.map((from, i) => {
    const to = outline[(i + 1) % outline.length];
    return {
      from,
      to,
      far: Math.hypot(
        (from.x + to.x) / 2 - POKED.x,
        (from.y + to.y) / 2 - POKED.y,
      ),
    };
  }),
);

export function trace(
  g: CanvasRenderingContext2D | Path2D,
  outline: readonly Point[],
) {
  outline.forEach(({ x, y }, i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
}
