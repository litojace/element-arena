/**
 * DEMO ONLY (not for merge): the backgrounds' ink pen at another width, so
 * the owner can pick a standard for the courts, raid arenas, the Plaza and
 * the Spire as they did for the dens (lobby-dens/kit.ts, INK_LINE 0.6) and
 * the characters (art-outline.ts, 0.8). Open the game with `?bgline=0.8`
 * (any number from 0.2 to 1.5); without it nothing here runs and every
 * background paints exactly as before.
 *
 * The backgrounds are canvas paintings with over a thousand `lineWidth`s,
 * so the switch works on the canvas, not on each painter: while a painter
 * runs inside `withBgInk(c, …)`, every stroke in an ink colour (a dark
 * stroke: no channel above INK_MAX) is drawn at the chosen share of its
 * width. White shines, coloured lines, gradients and everything filled
 * (ink filled in as shapes included) keep their size. An ink stroke
 * straight followed by a coloured stroke of the same path (a rope, a rim,
 * a neon tube: the ink is its outline) thins only the ink showing past the
 * colour, as the den kit's `thinInk` does, so the outline stays.
 */

type Ctx = CanvasRenderingContext2D;

/** A stroke this dark in every channel is ink (the courts' ink is 11,16,32). */
const INK_MAX = 72;

let asked: number | null | undefined;
/** The demo's pen share, or null when the switch is off (the default). */
export function bgLineScale(): number | null {
  if (asked !== undefined) return asked;
  asked = null;
  try {
    const raw = new URLSearchParams(location.search).get("bgline");
    const v = raw === null ? NaN : Number(raw);
    if (Number.isFinite(v) && v >= 0.2 && v <= 1.5 && v !== 1) asked = v;
  } catch {
    /* No location (tests in node): off. */
  }
  return asked;
}

/** What each colour was stroked with, for the demo's notes (window.__bgInk). */
const stats = new Map<string, { ink: boolean; n: number; widths: number[] }>();
function note(style: string, ink: boolean, w: number) {
  let s = stats.get(style);
  if (!s) stats.set(style, (s = { ink, n: 0, widths: [] }));
  s.n++;
  if (s.widths.length < 400) s.widths.push(Math.round(w * 100) / 100);
}

function rgbOf(style: unknown): [number, number, number, number] | null {
  if (typeof style !== "string") return null;
  if (style[0] === "#" && style.length === 7)
    return [
      parseInt(style.slice(1, 3), 16),
      parseInt(style.slice(3, 5), 16),
      parseInt(style.slice(5, 7), 16),
      1,
    ];
  const m = style.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const [r, g, b, a = 1] = m[1].split(",").map(Number);
  return [r, g, b, a];
}
export function isInk(style: unknown) {
  const c = rgbOf(style);
  return !!c && Math.max(c[0], c[1], c[2]) <= INK_MAX;
}

interface Held {
  path: Path2D | undefined;
  width: number;
  style: string;
  alpha: number;
  cap: CanvasLineCap;
  join: CanvasLineJoin;
  dash: number[];
  dashOffset: number;
  op: GlobalCompositeOperation;
  filter: string;
  shadow: [string, number, number, number];
}

const PASS = new Set(["stroke", "strokeRect", "constructor"]);
const wrapped = new WeakMap<Ctx, { depth: number; off: number }>();

/**
 * Run `paint` with ink strokes on `c` at the demo's share (see above).
 * Without the switch it only runs `paint`.
 */
export function withBgInk<T>(c: Ctx | null | undefined, paint: () => T): T {
  const k = bgLineScale();
  if (!k || !c) return paint();
  const had = wrapped.get(c);
  if (had) {
    had.depth++;
    try {
      return paint();
    } finally {
      had.depth--;
    }
  }
  const state = { depth: 1, off: 0 };
  wrapped.set(c, state);
  const proto = Object.getPrototypeOf(c) as Record<string, unknown>;
  const own = c as unknown as Record<string, unknown>;
  const native = (name: string) =>
    (proto[name] as (...a: unknown[]) => unknown).bind(c);
  const stroke = native("stroke") as (p?: Path2D) => void;
  const strokeRect = native("strokeRect") as (...a: number[]) => void;
  let held: Held | null = null;

  const hold = (path: Path2D | undefined): Held => ({
    path,
    width: c.lineWidth,
    style: c.strokeStyle as string,
    alpha: c.globalAlpha,
    cap: c.lineCap,
    join: c.lineJoin,
    dash: c.getLineDash(),
    dashOffset: c.lineDashOffset,
    op: c.globalCompositeOperation,
    filter: c.filter,
    shadow: [c.shadowColor, c.shadowBlur, c.shadowOffsetX, c.shadowOffsetY],
  });
  const draw = (h: Held, width: number) => {
    (proto.save as () => void).call(c);
    c.lineWidth = width;
    c.strokeStyle = h.style;
    c.globalAlpha = h.alpha;
    c.lineCap = h.cap;
    c.lineJoin = h.join;
    (proto.setLineDash as (d: number[]) => void).call(c, h.dash);
    c.lineDashOffset = h.dashOffset;
    c.globalCompositeOperation = h.op;
    c.filter = h.filter;
    [c.shadowColor, c.shadowBlur, c.shadowOffsetX, c.shadowOffsetY] = h.shadow;
    if (h.path) stroke(h.path);
    else stroke();
    (proto.restore as () => void).call(c);
  };
  const flush = () => {
    if (!held) return;
    const h = held;
    held = null;
    draw(h, h.width * k);
  };

  for (const name of Object.getOwnPropertyNames(proto)) {
    if (PASS.has(name)) continue;
    const d = Object.getOwnPropertyDescriptor(proto, name);
    if (!d || typeof d.value !== "function") continue;
    const fn = d.value as (...a: unknown[]) => unknown;
    own[name] = (...a: unknown[]) => {
      flush();
      return fn.apply(c, a);
    };
  }
  own.stroke = (path?: Path2D) => {
    const style = c.strokeStyle as string;
    const ink = state.off === 0 && isInk(style);
    if (typeof style === "string") note(style, ink, c.lineWidth);
    if (held) {
      const h = held;
      // A coloured line on the same path, narrower: the ink is its rim.
      if (!ink && h.path === path && c.lineWidth < h.width && !isInk(style)) {
        held = null;
        draw(h, c.lineWidth + (h.width - c.lineWidth) * k);
      } else flush();
    }
    if (ink) held = hold(path);
    else if (path) stroke(path);
    else stroke();
  };
  own.strokeRect = (x: number, y: number, w: number, h: number) => {
    flush();
    const ink = state.off === 0 && isInk(c.strokeStyle);
    if (typeof c.strokeStyle === "string")
      note(c.strokeStyle, ink, c.lineWidth);
    if (!ink) return strokeRect(x, y, w, h);
    const was = c.lineWidth;
    c.lineWidth = was * k;
    strokeRect(x, y, w, h);
    c.lineWidth = was;
  };
  try {
    return paint();
  } finally {
    flush();
    for (const name of Object.keys(own))
      if (typeof proto[name] === "function") delete own[name];
    wrapped.delete(c);
  }
}

/**
 * Inside `withBgInk`, draw `paint` at the full pen (a fighter or a pet on
 * the same canvas as the Plaza's ground: characters have their own weight).
 */
export function fullInk<T>(c: Ctx, paint: () => T): T {
  const s = wrapped.get(c);
  if (!s) return paint();
  s.off++;
  try {
    return paint();
  } finally {
    s.off--;
  }
}

if (typeof window !== "undefined" && bgLineScale())
  (window as unknown as { __bgInk: unknown }).__bgInk = () =>
    [...stats].map(([style, s]) => ({ style, ...s }));
