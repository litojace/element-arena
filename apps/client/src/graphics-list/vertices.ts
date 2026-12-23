import type Phaser from "phaser";
import { STRIDE } from "./path-points";
import { roundTable } from "./paths";

/**
 * Shapes written straight into the vertex buffer of
 * Phaser 3.90's MultiPipeline: the vertices its batchFillPath,
 * batchStrokePath, batchFillTriangle and batchFillRect write, to the byte,
 * and flushed at the same ones, without a chain of calls for every triangle
 * (tests/unit/graphics-vertices.test.ts holds the two together).
 */

type Matrix = Phaser.GameObjects.Components.TransformMatrix;
interface Tint {
  TL: number;
  TR: number;
  BL: number;
  BR: number;
}
export type ShapePipeline = Phaser.Renderer.WebGL.Pipelines.MultiPipeline & {
  fillTint: Tint;
  strokeTint: Tint;
  calcMatrix: Matrix;
  vertexViewF32: Float32Array;
  vertexViewU32: Uint32Array;
  currentBatch: { start: number; count: number } | null;
  setTexture2D: () => number;
};

/** The numbers in a vertex: x, y, u, v, texture unit, tint effect, tint. */
const VERTEX = 7;
/** The tint effect that paints its tint and no texture. */
const SOLID = 2;

/** Make room for `vertices` more, in an open batch: its texture unit. */
function room(pipeline: ShapePipeline, vertices: number) {
  if (pipeline.vertexCount + vertices > pipeline.vertexCapacity)
    pipeline.flush();
  return pipeline.currentBatch ? pipeline.currentUnit : pipeline.setTexture2D();
}
/** Take in the `vertices` just written. */
function written(pipeline: ShapePipeline, vertices: number) {
  pipeline.vertexCount += vertices;
  const batch = pipeline.currentBatch!;
  batch.count = pipeline.vertexCount - batch.start;
}

/** One triangle of the fill's colours, where it is on the screen. */
function triangle(
  pipeline: ShapePipeline,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
) {
  const unit = room(pipeline, 3),
    f32 = pipeline.vertexViewF32,
    u32 = pipeline.vertexViewU32,
    tint = pipeline.fillTint,
    at = pipeline.vertexCount * VERTEX;
  f32[at] = x0;
  f32[at + 1] = y0;
  f32[at + 2] = 0;
  f32[at + 3] = 0;
  f32[at + 4] = unit;
  f32[at + 5] = SOLID;
  u32[at + 6] = tint.TL;
  f32[at + 7] = x1;
  f32[at + 8] = y1;
  f32[at + 9] = 0;
  f32[at + 10] = 1;
  f32[at + 11] = unit;
  f32[at + 12] = SOLID;
  u32[at + 13] = tint.TR;
  f32[at + 14] = x2;
  f32[at + 15] = y2;
  f32[at + 16] = 1;
  f32[at + 17] = 1;
  f32[at + 18] = unit;
  f32[at + 19] = SOLID;
  u32[at + 20] = tint.BL;
  written(pipeline, 3);
}

/** A shape's points on the screen, x and y in turn: written over by each. */
let onScreen = new Float64Array(512);
function screenRoom(points: number) {
  if (onScreen.length < points * 2) onScreen = new Float64Array(points * 4);
  return onScreen;
}
/** The first `n` points on the screen as a fan from the first. */
function writeFan(pipeline: ShapePipeline, n: number) {
  const xy = onScreen,
    { TL, TR, BL } = pipeline.fillTint;
  for (let i = 2; i < n;) {
    // As many triangles as there is room for.
    const unit = room(pipeline, 3),
      f32 = pipeline.vertexViewF32,
      u32 = pipeline.vertexViewU32,
      space = pipeline.vertexCapacity - pipeline.vertexCount,
      until = Math.min(n, i + Math.floor(space / 3)),
      count = (until - i) * 3;
    let at = pipeline.vertexCount * VERTEX;
    for (; i < until; i++, at += VERTEX * 3) {
      f32[at] = xy[0];
      f32[at + 1] = xy[1];
      f32[at + 2] = 0;
      f32[at + 3] = 0;
      f32[at + 4] = unit;
      f32[at + 5] = SOLID;
      u32[at + 6] = TL;
      f32[at + 7] = xy[i * 2 - 2];
      f32[at + 8] = xy[i * 2 - 1];
      f32[at + 9] = 0;
      f32[at + 10] = 1;
      f32[at + 11] = unit;
      f32[at + 12] = SOLID;
      u32[at + 13] = TR;
      f32[at + 14] = xy[i * 2];
      f32[at + 15] = xy[i * 2 + 1];
      f32[at + 16] = 1;
      f32[at + 17] = 1;
      f32[at + 18] = unit;
      f32[at + 19] = SOLID;
      u32[at + 20] = BL;
    }
    written(pipeline, count);
  }
}

/**
 * Fill a convex path as a fan from its first point. Where the path comes back
 * to that point at its end, the triangles there have no area: they are left
 * out.
 */
export function fillFan(
  pipeline: ShapePipeline,
  xyw: Float64Array,
  from: number,
  length: number,
  { a, b, c, d, e, f }: Matrix,
) {
  const n = openLength(xyw, from, length),
    xy = screenRoom(n);
  for (let k = 0, i = from; k < n; k++, i += STRIDE) {
    xy[k * 2] = xyw[i] * a + xyw[i + 1] * c + e;
    xy[k * 2 + 1] = xyw[i] * b + xyw[i + 1] * d + f;
  }
  writeFan(pipeline, n);
}

/** Fill an ellipse of `points` points, as a fan from its first. */
export function fillEllipse(
  pipeline: ShapePipeline,
  x: number,
  y: number,
  halfWidth: number,
  halfHeight: number,
  points: number,
  { a, b, c, d, e, f }: Matrix,
) {
  const round = roundTable(points),
    xy = screenRoom(points),
    left = x * a + y * c + e,
    top = x * b + y * d + f;
  for (let i = 0; i < points * 2; i += 2) {
    const px = halfWidth * round[i],
      py = halfHeight * round[i + 1];
    xy[i] = px * a + py * c + left;
    xy[i + 1] = px * b + py * d + top;
  }
  writeFan(pipeline, points);
}

/** How many points a path has before it comes back to its first. */
function openLength(xyw: Float64Array, from: number, length: number) {
  let n = length;
  for (let i = from + (n - 1) * STRIDE; n > 1; n--, i -= STRIDE)
    if (xyw[i] !== xyw[from] || xyw[i + 1] !== xyw[from + 1]) break;
  return n;
}

/** Fill any path, cut into triangles by `earcut` (Phaser's own). */
export function fillCut(
  pipeline: ShapePipeline,
  xyw: Float64Array,
  from: number,
  length: number,
  m: Matrix,
  earcut: (flat: number[]) => number[],
) {
  const { a, b, c, d, e, f } = m,
    flat: number[] = [];
  for (let n = 0, i = from; n < length; n++, i += STRIDE)
    flat.push(xyw[i], xyw[i + 1]);
  const corners = earcut(flat);
  for (let i = 0; i < corners.length; i += 3) {
    const p0 = corners[i] * 2,
      p1 = corners[i + 1] * 2,
      p2 = corners[i + 2] * 2;
    triangle(
      pipeline,
      flat[p0] * a + flat[p0 + 1] * c + e,
      flat[p0] * b + flat[p0 + 1] * d + f,
      flat[p1] * a + flat[p1 + 1] * c + e,
      flat[p1] * b + flat[p1 + 1] * d + f,
      flat[p2] * a + flat[p2 + 1] * c + e,
      flat[p2] * b + flat[p2 + 1] * d + f,
    );
  }
}

/** A triangle with its corners in the layer's own space. */
export function fillTriangle(
  pipeline: ShapePipeline,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  { a, b, c, d, e, f }: Matrix,
) {
  triangle(
    pipeline,
    x0 * a + y0 * c + e,
    x0 * b + y0 * d + f,
    x1 * a + y1 * c + e,
    x1 * b + y1 * d + f,
    x2 * a + y2 * c + e,
    x2 * b + y2 * d + f,
  );
}

/** A box in the layer's own space. */
export function fillRect(
  pipeline: ShapePipeline,
  x: number,
  y: number,
  width: number,
  height: number,
  { a, b, c, d, e, f }: Matrix,
) {
  const xw = x + width,
    yh = y + height;
  quad(
    pipeline,
    pipeline.fillTint,
    x * a + y * c + e,
    x * b + y * d + f,
    x * a + yh * c + e,
    x * b + yh * d + f,
    xw * a + yh * c + e,
    xw * b + yh * d + f,
    xw * a + y * c + e,
    xw * b + y * d + f,
  );
}

/** Fill a band: a quad from each of its stations to the next. */
export function fillBand(
  pipeline: ShapePipeline,
  /** x and y of a station's one edge, then of its other. */
  points: number[],
  from: number,
  stations: number,
  { a, b, c, d, e, f }: Matrix,
) {
  let ux = 0,
    uy = 0,
    lx = 0,
    ly = 0;
  for (let n = 0, i = from; n < stations; n++, i += 4) {
    const ux1 = points[i] * a + points[i + 1] * c + e,
      uy1 = points[i] * b + points[i + 1] * d + f,
      lx1 = points[i + 2] * a + points[i + 3] * c + e,
      ly1 = points[i + 2] * b + points[i + 3] * d + f;
    if (n)
      quad(pipeline, pipeline.fillTint, ux, uy, lx, ly, lx1, ly1, ux1, uy1);
    ux = ux1;
    uy = uy1;
    lx = lx1;
    ly = ly1;
  }
}

/** A quad: top left, bottom left, bottom right, top right. */
function quad(
  pipeline: ShapePipeline,
  tint: Tint,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
) {
  const unit = room(pipeline, 6),
    f32 = pipeline.vertexViewF32,
    u32 = pipeline.vertexViewU32,
    at = pipeline.vertexCount * VERTEX;
  f32[at] = f32[at + 21] = x0;
  f32[at + 1] = f32[at + 22] = y0;
  f32[at + 2] = f32[at + 23] = 0;
  f32[at + 3] = f32[at + 24] = 0;
  f32[at + 4] = f32[at + 25] = unit;
  f32[at + 5] = f32[at + 26] = SOLID;
  u32[at + 6] = u32[at + 27] = tint.TL;
  f32[at + 7] = x1;
  f32[at + 8] = y1;
  f32[at + 9] = 0;
  f32[at + 10] = 1;
  f32[at + 11] = unit;
  f32[at + 12] = SOLID;
  u32[at + 13] = tint.BL;
  f32[at + 14] = f32[at + 28] = x2;
  f32[at + 15] = f32[at + 29] = y2;
  f32[at + 16] = f32[at + 30] = 1;
  f32[at + 17] = f32[at + 31] = 1;
  f32[at + 18] = f32[at + 32] = unit;
  f32[at + 19] = f32[at + 33] = SOLID;
  u32[at + 20] = u32[at + 34] = tint.BR;
  f32[at + 35] = x3;
  f32[at + 36] = y3;
  f32[at + 37] = 1;
  f32[at + 38] = 0;
  f32[at + 39] = unit;
  f32[at + 40] = SOLID;
  u32[at + 41] = tint.TR;
  written(pipeline, 6);
}

/** The widest gap at a corner that nobody sees, in screen pixels. */
const JOIN_TOLERANCE = 0.25;

/**
 * Stroke a path: a quad for each of its segments, and one between two of
 * them where the line is thick enough (over 2) for the corner to show and it
 * turns enough to leave a gap over `gap` screen pixels. A smooth curve has no
 * such corner: Phaser joins its every point.
 */
export function strokePath(
  pipeline: ShapePipeline,
  xyw: Float64Array,
  from: number,
  length: number,
  lineWidth: number,
  open: boolean,
  m: Matrix,
  gap = JOIN_TOLERANCE,
) {
  const { a, b, c, d, e, f } = m,
    tint = pipeline.strokeTint,
    joins = lineWidth > 2,
    seen = (x0: number, y0: number, x1: number, y1: number) =>
      (x1 - x0) ** 2 + (y1 - y0) ** 2 >= gap * gap,
    last = from + (length - 1) * STRIDE;
  // The first segment's start and the last one's end, to join at.
  let started = false,
    sx0 = 0,
    sy0 = 0,
    sx1 = 0,
    sy1 = 0,
    ended = false,
    ex0 = 0,
    ey0 = 0,
    ex1 = 0,
    ey1 = 0;
  for (let i = from; i < last; i += STRIDE) {
    const ax = xyw[i],
      ay = xyw[i + 1],
      bx = xyw[i + STRIDE],
      by = xyw[i + STRIDE + 1],
      aw = xyw[i + 2] / 2,
      bw = xyw[i + STRIDE + 2] / 2,
      dx = bx - ax,
      dy = by - ay,
      len = Math.sqrt(dx * dx + dy * dy);
    if (len === 0) continue;
    const al0 = (aw * (by - ay)) / len,
      al1 = (aw * (ax - bx)) / len,
      bl0 = (bw * (by - ay)) / len,
      bl1 = (bw * (ax - bx)) / len,
      brX = (bx - bl0) * a + (by - bl1) * c + e,
      brY = (bx - bl0) * b + (by - bl1) * d + f,
      blX = (ax - al0) * a + (ay - al1) * c + e,
      blY = (ax - al0) * b + (ay - al1) * d + f,
      trX = (bx + bl0) * a + (by + bl1) * c + e,
      trY = (bx + bl0) * b + (by + bl1) * d + f,
      tlX = (ax + al0) * a + (ay + al1) * c + e,
      tlY = (ax + al0) * b + (ay + al1) * d + f;
    quad(pipeline, tint, tlX, tlY, blX, blY, brX, brY, trX, trY);
    if (!joins) continue;
    if (i > from && ended) {
      if (seen(tlX, tlY, ex1, ey1))
        quad(pipeline, tint, tlX, tlY, blX, blY, ex0, ey0, ex1, ey1);
    } else {
      sx0 = tlX;
      sy0 = tlY;
      sx1 = blX;
      sy1 = blY;
      started = true;
    }
    if (!open && i === last - STRIDE && started) {
      if (seen(trX, trY, sx0, sy0))
        quad(pipeline, tint, brX, brY, trX, trY, sx0, sy0, sx1, sy1);
    } else {
      ex0 = brX;
      ey0 = brY;
      ex1 = trX;
      ey1 = trY;
      ended = true;
    }
  }
}
