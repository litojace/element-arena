/**
 * Antialiased clips on an OffscreenCanvas (the court-paint worker).
 *
 * Chromium antialiases `clip()` edges on a page's <canvas> but not on an
 * OffscreenCanvas, whose 2D context never reads that setting. The court
 * painters clip hundreds of times (a Frostbite Lake surround: 458), so a
 * court painted in the worker came out with stair-stepped slab, snow-cap
 * and shadow edges where the page's were smooth (17 Dec 2026, 3x crops on
 * PR #1395).
 *
 * This wraps a worker context so each clip is soft again:
 * - At clip(): the clip's box (its path's bounds, from the points given to
 *   the path) is copied aside, its antialiased coverage is drawn into a
 *   mask, and drawing is held to the box by a clip on whole pixels (which
 *   no antialiasing changes).
 * - At the matching restore() (or finishSoftClips at the end), the box is
 *   blended between what it held before the clip and what was drawn since,
 *   by the mask: what a soft clip does, applied once at the end instead of
 *   at each draw (an edge pixel drawn over twice can differ by a step or two
 *   of 255).
 * Paths the wrapper can't bound (a Path2D made from SVG text) use the whole
 * canvas as their box: right, only slower.
 *
 * The canvas is read with getImageData, never drawn from: drawing part of a
 * canvas somewhere else takes a snapshot of all of it, and the next stroke
 * on it then copies the whole canvas (9 ms a time on a 2x floor, measured).
 * Read and put back, its pixels come back exactly as they were.
 */

type Ctx = OffscreenCanvasRenderingContext2D;
interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
const EMPTY = (): Box => ({
  x0: Infinity,
  y0: Infinity,
  x1: -Infinity,
  y1: -Infinity,
});
const grow = (b: Box, x: number, y: number) => {
  if (x < b.x0) b.x0 = x;
  if (y < b.y0) b.y0 = y;
  if (x > b.x1) b.x1 = x;
  if (y > b.y1) b.y1 = y;
};
/** A box's corners through a transform, as a box. */
function through(b: Box, m: DOMMatrixReadOnly): Box {
  const out = EMPTY();
  for (const [x, y] of [
    [b.x0, b.y0],
    [b.x1, b.y0],
    [b.x0, b.y1],
    [b.x1, b.y1],
  ])
    grow(out, m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f);
  return out;
}

/**
 * The calls that add to a path, and the points each covers (with a
 * curve's control points and an arc's whole circle: never too small).
 */
function pathPoints(name: string, a: number[]): number[][] | undefined {
  switch (name) {
    case "moveTo":
    case "lineTo":
      return [[a[0], a[1]]];
    case "quadraticCurveTo":
      return [
        [a[0], a[1]],
        [a[2], a[3]],
      ];
    case "bezierCurveTo":
      return [
        [a[0], a[1]],
        [a[2], a[3]],
        [a[4], a[5]],
      ];
    case "arcTo":
      return [
        [a[0] - a[4], a[1] - a[4]],
        [a[0] + a[4], a[1] + a[4]],
        [a[2] - a[4], a[3] - a[4]],
        [a[2] + a[4], a[3] + a[4]],
      ];
    case "arc":
      return [
        [a[0] - a[2], a[1] - a[2]],
        [a[0] + a[2], a[1] + a[2]],
      ];
    case "ellipse": {
      const r = Math.max(Math.abs(a[2]), Math.abs(a[3]));
      return [
        [a[0] - r, a[1] - r],
        [a[0] + r, a[1] + r],
      ];
    }
    case "rect":
    case "roundRect":
      return [
        [a[0], a[1]],
        [a[0] + a[2], a[1] + a[3]],
      ];
    default:
      return undefined;
  }
}

/** A Path2D that knows its bounds (in its own coordinates), if it can. */
export class BoundedPath2D extends Path2D {
  bounds: Box | null = EMPTY();
  constructor(path?: Path2D | string) {
    super(path as Path2D);
    if (typeof path === "string") this.bounds = null;
    else if (path)
      this.bounds =
        path instanceof BoundedPath2D && path.bounds
          ? { ...path.bounds }
          : null;
  }
  addPath(path: Path2D, m?: DOMMatrix2DInit) {
    super.addPath(path, m);
    const inner = path instanceof BoundedPath2D ? path.bounds : null;
    if (!inner || !this.bounds) {
      this.bounds = null;
      return;
    }
    const b = m ? through(inner, DOMMatrix.fromMatrix(m)) : inner;
    grow(this.bounds, b.x0, b.y0);
    grow(this.bounds, b.x1, b.y1);
  }
}
for (const name of [
  "moveTo",
  "lineTo",
  "quadraticCurveTo",
  "bezierCurveTo",
  "arcTo",
  "arc",
  "ellipse",
  "rect",
  "roundRect",
] as const) {
  const native = (Path2D.prototype as unknown as Record<string, unknown>)[
    name
  ] as ((...a: unknown[]) => void) | undefined;
  if (!native) continue;
  Object.defineProperty(BoundedPath2D.prototype, name, {
    configurable: true,
    writable: true,
    value(this: BoundedPath2D, ...a: number[]) {
      native.apply(this, a);
      if (!this.bounds) return;
      for (const [x, y] of pathPoints(name, a)!) grow(this.bounds, x, y);
    },
  });
}

interface Pending {
  /** The save() depth it was made at: undone by the restore() out of it. */
  depth: number;
  x: number;
  y: number;
  w: number;
  h: number;
  /** The box before the clip, already cut by the clip's coverage. */
  before: Scratch;
  mask: Scratch;
}
/** A reused canvas: only its top-left w × h is in use. */
interface Scratch {
  canvas: OffscreenCanvas;
  ctx: Ctx;
}
/** A path call, with the transform it was made under. */
type PathCall = [name: string, args: unknown[], matrix: DOMMatrix];
interface SoftState {
  pending: Pending[];
  depth: number;
  /** The current path's bounds on the canvas (device px), and its calls. */
  path: Box | null;
  calls: PathCall[];
  /** The transform, while unchanged since it was read. */
  matrix: DOMMatrix | null;
  /** Canvases for each open clip's before and mask (by its place in pending), and one to settle with. */
  befores: Scratch[];
  masks: Scratch[];
  now?: Scratch;
}
const states = new WeakMap<object, SoftState>();
const TRANSFORMS = new Set([
  "setTransform",
  "resetTransform",
  "transform",
  "translate",
  "rotate",
  "scale",
  "restore",
]);

/** A scratch canvas at least w × h, its top-left w × h cleared and plain. */
function scratch(pool: Scratch[], i: number, w: number, h: number): Scratch {
  let s = pool[i];
  if (!s) {
    const canvas = new OffscreenCanvas(w, h);
    s = pool[i] = { canvas, ctx: canvas.getContext("2d")! };
  } else if (s.canvas.width < w || s.canvas.height < h) {
    s.canvas.width = Math.max(s.canvas.width, w);
    s.canvas.height = Math.max(s.canvas.height, h);
  }
  s.ctx.setTransform(1, 0, 0, 1, 0, 0);
  s.ctx.globalCompositeOperation = "source-over";
  s.ctx.clearRect(0, 0, w, h);
  return s;
}
/** Run `draw` on the plain context: whole pixels, no effects. */
function plainly(ctx: Ctx, draw: () => void) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.shadowColor = "transparent";
  ctx.filter = "none";
  draw();
  ctx.restore();
}

function clipSoftly(ctx: Ctx, s: SoftState, args: unknown[]) {
  const W = ctx.canvas.width,
    H = ctx.canvas.height;
  const path = args[0] instanceof Path2D ? args[0] : undefined;
  const rule = (path ? args[1] : args[0]) as CanvasFillRule | undefined;
  const matrix = (s.matrix ??= ctx.getTransform());
  let box: Box | null;
  if (path)
    box =
      path instanceof BoundedPath2D && path.bounds
        ? through(path.bounds, matrix)
        : null;
  else box = s.path;
  // Two pixels of room round the edge's antialiasing; the whole canvas when
  // the path's bounds are unknown. Inside the clip already open (drawing
  // can't leave it, and the box is put back only where it can draw).
  const open = s.pending[s.pending.length - 1];
  const x = Math.max(open?.x ?? 0, Math.floor((box ? box.x0 : 0) - 2)),
    y = Math.max(open?.y ?? 0, Math.floor((box ? box.y0 : 0) - 2)),
    x1 = Math.min(
      open ? open.x + open.w : W,
      Math.ceil((box ? box.x1 : W) + 2),
    ),
    y1 = Math.min(
      open ? open.y + open.h : H,
      Math.ceil((box ? box.y1 : H) + 2),
    );
  const w = Math.max(0, x1 - x),
    h = Math.max(0, y1 - y);
  if (w && h) {
    const i = s.pending.length;
    // The clip's coverage, antialiased as a fill is, drawn into the mask
    // from the same path calls under the same transforms (the box's corner
    // at the mask's).
    const mask = scratch(s.masks, i, w, h);
    const m = mask.ctx;
    m.fillStyle = "#000";
    if (path) {
      m.setTransform(
        matrix.a,
        matrix.b,
        matrix.c,
        matrix.d,
        matrix.e - x,
        matrix.f - y,
      );
      m.fill(path, rule);
    } else {
      m.beginPath();
      let last: DOMMatrix | undefined;
      for (const [name, a, t] of s.calls) {
        if (t !== last) m.setTransform(t.a, t.b, t.c, t.d, t.e - x, t.f - y);
        last = t;
        (m as unknown as Record<string, (...a: unknown[]) => void>)[name](...a);
      }
      m.fill(rule);
    }
    // The box as it was, where the clip doesn't cover it.
    const before = scratch(s.befores, i, w, h);
    before.ctx.putImageData(ctx.getImageData(x, y, w, h), 0, 0);
    before.ctx.globalCompositeOperation = "destination-out";
    before.ctx.drawImage(mask.canvas, 0, 0, w, h, 0, 0, w, h);
    s.pending.push({ depth: s.depth, x, y, w, h, before, mask });
  }
  // Drawing is held to the box (whole pixels: nothing to antialias).
  const hold = new Path2D();
  hold.rect(x, y, w, h);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clip(hold);
  ctx.setTransform(matrix);
}

/**
 * Blend a clip's box between what it held before and what was drawn since,
 * by the clip's coverage: before × (1 − coverage) + now × coverage.
 */
function settle(ctx: Ctx, s: SoftState, p: Pending) {
  const { x, y, w, h } = p;
  const now = (s.now = scratch(s.now ? [s.now] : [], 0, w, h));
  now.ctx.putImageData(ctx.getImageData(x, y, w, h), 0, 0);
  now.ctx.globalCompositeOperation = "destination-in";
  now.ctx.drawImage(p.mask.canvas, 0, 0, w, h, 0, 0, w, h);
  plainly(ctx, () => {
    ctx.clearRect(x, y, w, h);
    ctx.drawImage(p.before.canvas, 0, 0, w, h, x, y, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(now.canvas, 0, 0, w, h, x, y, w, h);
  });
}

/** Settle the clips made at `depth` or deeper, newest first. */
function settleDown(ctx: Ctx, s: SoftState, depth: number) {
  while (s.pending.length && s.pending[s.pending.length - 1].depth >= depth)
    settle(ctx, s, s.pending.pop()!);
}

/** This context, with clips that are antialiased as on a page's canvas. */
export function softClipContext(ctx: Ctx): Ctx {
  const s: SoftState = {
    pending: [],
    depth: 0,
    path: null,
    calls: [],
    matrix: null,
    befores: [],
    masks: [],
  };
  const wrapped = new Proxy(ctx, {
    get(target, key) {
      const value = Reflect.get(target, key, target) as unknown;
      if (typeof value !== "function") return value;
      const name = key as string;
      return (...args: unknown[]) => {
        if (name === "clip") return clipSoftly(target, s, args);
        if (name === "save") s.depth++;
        if (name === "restore") {
          settleDown(target, s, s.depth);
          s.depth = Math.max(0, s.depth - 1);
        }
        if (TRANSFORMS.has(name)) s.matrix = null;
        if (name === "beginPath") {
          s.path = null;
          s.calls = [];
        } else if (name === "drawImage" || name === "createPattern")
          finishSoftClips(args[0]);
        else if (name === "closePath")
          s.calls.push([name, args, (s.matrix ??= target.getTransform())]);
        else {
          const points = pathPoints(name, args as number[]);
          if (points) {
            const m = (s.matrix ??= target.getTransform());
            s.calls.push([name, args, m]);
            s.path ??= EMPTY();
            for (const [px, py] of points)
              grow(
                s.path,
                m.a * px + m.c * py + m.e,
                m.b * px + m.d * py + m.f,
              );
          }
        }
        return (value as (...a: unknown[]) => unknown).apply(target, args);
      };
    },
    set(target, key, value) {
      return Reflect.set(target, key, value, target);
    },
  });
  states.set(ctx.canvas, s);
  states.set(wrapped, s);
  return wrapped;
}

/**
 * Settle every clip still open on this canvas or context: the picture is
 * finished, or drawn somewhere else while a clip is open (a clip made
 * outside any save()). Anything else passes.
 */
export function finishSoftClips(target: unknown) {
  if (!target || typeof target !== "object") return;
  const s = states.get(target);
  if (!s?.pending.length) return;
  const canvas = (
    target instanceof OffscreenCanvas
      ? target
      : (target as { canvas: OffscreenCanvas }).canvas
  ) as OffscreenCanvas;
  settleDown(canvas.getContext("2d") as Ctx, s, 0);
}
