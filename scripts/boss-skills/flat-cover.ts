// How much of the screen flat color covers in one frame: every shape a
// Graphics layer fills or strokes, from the commands it holds. Glow, smoke and
// pictures are counted by the effects engine; a wash over the whole court
// costs a weak phone a layer of its own all the same. A still drawing (STILL)
// is passed over: only the raiders' own moves use one, whichever attacks run.

import {
  COMMAND,
  numbersAfter,
} from "../../apps/client/src/graphics-list/commands";

/** Fainter than this, a shape is as good as not there. */
const SEEN = 0.02;

export interface View {
  x: number;
  y: number;
  width: number;
  height: number;
}
type Point = [number, number];
/** a, b, c, d, tx, ty, as a canvas has it. */
type Matrix = [number, number, number, number, number, number];
const times = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

/** The part of a shape on one side of a line (Sutherland and Hodgman's way). */
function cut(shape: Point[], axis: 0 | 1, at: number, keep: 1 | -1) {
  const inside = (p: Point) => (p[axis] - at) * keep >= 0,
    kept: Point[] = [];
  shape.forEach((b, i) => {
    const a = shape[(i + shape.length - 1) % shape.length];
    if (inside(a) !== inside(b)) {
      const k = (at - a[axis]) / (b[axis] - a[axis]);
      kept.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
    }
    if (inside(b)) kept.push(b);
  });
  return kept;
}
function areaIn(shape: Point[], v: View) {
  let left = cut(shape, 0, v.x, 1);
  left = cut(left, 0, v.x + v.width, -1);
  left = cut(left, 1, v.y, 1);
  left = cut(left, 1, v.y + v.height, -1);
  let twice = 0;
  left.forEach(([x, y], i) => {
    const [nx, ny] = left[(i + 1) % left.length];
    twice += x * ny - nx * y;
  });
  return Math.abs(twice) / 2;
}
/** How long a line runs inside the view, by its pieces' middles. */
function lengthIn(line: Point[], v: View) {
  let long = 0;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1],
      [bx, by] = line[i],
      x = (ax + bx) / 2,
      y = (ay + by) / 2;
    if (x >= v.x && y >= v.y && x <= v.x + v.width && y <= v.y + v.height)
      long += Math.hypot(bx - ax, by - ay);
  }
  return long;
}

/** An ellipse's outline: its middle, half its width and height, its points. */
const ellipse = ([x, y, halfWide, halfHigh, points]: number[]): Point[] =>
  Array.from({ length: points }, (_, k) => {
    const angle = (k / points) * Math.PI * 2;
    return [x + Math.cos(angle) * halfWide, y + Math.sin(angle) * halfHigh];
  });

/** What one layer's shapes cover, in screens; shapes over each other add up. */
export function flatCover(commands: readonly number[], view: View): number {
  let m: Matrix = [1, 0, 0, 1, 0, 0],
    path: Point[][] = [],
    fill = 1,
    stroke = 1,
    wide = 0,
    area = 0;
  const kept: Matrix[] = [],
    at = (x: number, y: number): Point => [
      m[0] * x + m[2] * y + m[4],
      m[1] * x + m[3] * y + m[5],
    ],
    lineTo = (p: Point) =>
      path.length ? path[path.length - 1].push(p) : path.push([p]),
    fills = (shape: Point[]) => {
      if (fill > SEEN) area += areaIn(shape, view);
    },
    strokes = (line: Point[]) => {
      if (stroke > SEEN)
        area += lengthIn(line, view) * wide * Math.hypot(m[0], m[1]);
    };
  for (let i = 0; i < commands.length;) {
    const what = commands[i],
      count = numbersAfter(commands, i);
    if (count === undefined)
      throw new Error(`flat-cover: no such command ${what} at ${i}`);
    const a = commands.slice(i + 1, i + 1 + count);
    i += 1 + count;
    if (what === COMMAND.BEGIN_PATH) path = [];
    else if (what === COMMAND.MOVE_TO) path.push([at(a[0], a[1])]);
    else if (what === COMMAND.LINE_TO) lineTo(at(a[0], a[1]));
    else if (what === COMMAND.ARC) {
      const [x, y, r, from, to] = a,
        n = Math.max(2, Math.ceil(Math.abs(to - from) / 0.2));
      for (let k = 0; k <= n; k++) {
        const angle = from + ((to - from) * k) / n;
        lineTo(at(x + Math.cos(angle) * r, y + Math.sin(angle) * r));
      }
    } else if (what === COMMAND.FILL_ELLIPSE)
      fills(ellipse(a).map((p) => at(...p)));
    else if (what === COMMAND.STROKE_ELLIPSE) {
      const line = ellipse(a).map((p) => at(...p));
      strokes([...line, line[0]]);
    } else if (what === COMMAND.FILL_BAND) {
      // Station by station: a point on the one edge and one on the other.
      const corner = (k: number) => at(a[1 + k * 2], a[2 + k * 2]);
      for (let k = 0; k + 3 < a[0] * 2; k += 2)
        fills([corner(k), corner(k + 1), corner(k + 3), corner(k + 2)]);
    } else if (what === COMMAND.FILL_POINTS || what === COMMAND.STROKE_POINTS) {
      const line = Array.from({ length: a[0] }, (_, k) =>
        at(a[2 + k * 2], a[3 + k * 2]),
      );
      if (a[1]) line.push(line[0]);
      path = [line];
      if (what === COMMAND.FILL_POINTS) fills(line);
      else strokes(line);
    } else if (what === COMMAND.CLOSE_PATH) {
      const last = path[path.length - 1];
      if (last?.length) last.push(last[0]);
    } else if (what === COMMAND.FILL_PATH) path.forEach(fills);
    else if (what === COMMAND.STROKE_PATH) path.forEach(strokes);
    else if (what === COMMAND.FILL_RECT) {
      const [x, y, w, h] = a;
      fills([at(x, y), at(x + w, y), at(x + w, y + h), at(x, y + h)]);
    } else if (
      what === COMMAND.FILL_TRIANGLE ||
      what === COMMAND.STROKE_TRIANGLE
    ) {
      const corners = [at(a[0], a[1]), at(a[2], a[3]), at(a[4], a[5])];
      if (what === COMMAND.FILL_TRIANGLE) fills(corners);
      else strokes([...corners, corners[0]]);
    } else if (what === COMMAND.LINE_STYLE) [wide, , stroke] = a;
    else if (what === COMMAND.FILL_STYLE) [, fill] = a;
    else if (what === COMMAND.SAVE) kept.push(m);
    else if (what === COMMAND.RESTORE) m = kept.pop() ?? m;
    else if (what === COMMAND.TRANSLATE) m = times(m, [1, 0, 0, 1, a[0], a[1]]);
    else if (what === COMMAND.SCALE) m = times(m, [a[0], 0, 0, a[1], 0, 0]);
    else if (what === COMMAND.ROTATE) {
      const c = Math.cos(a[0]),
        s = Math.sin(a[0]);
      m = times(m, [c, s, -s, c, 0, 0]);
    }
  }
  return area / (view.width * view.height);
}
