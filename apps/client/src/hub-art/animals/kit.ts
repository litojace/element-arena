import { rim } from "../tree-line";

/**
 * The brushes the Plaza's animals are painted with: a baked canvas, soft
 * shade, fur and feather strokes, outlines with locks of fur, the glossy
 * eye. What an animal looks like is in its own file here; how it walks is
 * in gait.ts.
 */
export type Ctx = CanvasRenderingContext2D;
export interface Sprite {
  c: HTMLCanvasElement;
  w: number;
  h: number;
  ax: number;
  ay: number;
}
/** What gfx.ts lends the animals. */
export interface AnimalKit {
  memo: <T>(k: string, fn: () => T) => T;
  blit: (
    g: Ctx,
    s: Sprite,
    x: number,
    y: number,
    k?: number,
    flip?: boolean,
    alpha?: number,
    rot?: number,
  ) => void;
  shadow: (
    g: Ctx,
    x: number,
    y: number,
    rx: number,
    ry: number,
    a?: number,
  ) => void;
  lt: (c: string, t: number) => string;
  dk: (c: string, t: number) => string;
  mix: (a: string, b: string, t: number) => string;
  rgba: (c: string, a: number) => string;
}

/** Baked animal parts are painted at this many pixels a world pixel, as GFX's
 *  sprites are. At 3 a phone drew them well under their own size, and each
 *  needed shrunk copies made (plaza/kept-shrinks.ts). */
const RES = 2;
/** The animals' outline: the ducks' thin pen (tree-line.ts). */
export const PEN = rim(1.3);

/** A point of an outline; `lock` raises that many units of fur on the
 *  stretch from it to the next, in `n` locks. */
export type Knot = [x: number, y: number, lock?: number, n?: number];
type Shape = (g: Ctx) => void;

/** Numbers from 0 to 1 that come out the same for every bake. */
export function dice(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A smooth closed outline through its knots, with locks of fur on it. */
export function outline(knots: Knot[]): Shape {
  const n = knots.length,
    at = (i: number) => knots[(i + n) % n];
  const point = (i: number, u: number): [number, number] => {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const on = (k: 0 | 1) =>
      0.5 *
      (2 * b[k] +
        (c[k] - a[k]) * u +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
    return [on(0), on(1)];
  };
  let area = 0;
  for (let i = 0; i < n; i++)
    area += at(i)[0] * at(i + 1)[1] - at(i + 1)[0] * at(i)[1];
  const out = area > 0 ? 1 : -1;
  return (g) => {
    g.beginPath();
    g.moveTo(...point(0, 0));
    for (let i = 0; i < n; i++) {
      const lock = at(i)[2] ?? 0;
      if (!lock) {
        for (let k = 1; k <= 8; k++) g.lineTo(...point(i, k / 8));
        continue;
      }
      const locks = at(i)[3] ?? 3;
      for (let k = 0; k < locks; k++) {
        const [x0, y0] = point(i, k / locks),
          [x1, y1] = point(i, (k + 1) / locks),
          l = Math.hypot(x1 - x0, y1 - y0) || 1,
          nx = ((y1 - y0) / l) * out,
          ny = (-(x1 - x0) / l) * out,
          tall = lock * (k % 2 ? 0.7 : 1),
          tx = x0 + (x1 - x0) * 0.98 + nx * tall,
          ty = y0 + (y1 - y0) * 0.98 + ny * tall;
        g.quadraticCurveTo(
          x0 + (x1 - x0) * 0.45 + nx * tall * 0.85,
          y0 + (y1 - y0) * 0.45 + ny * tall * 0.85,
          tx,
          ty,
        );
        g.lineTo(x1, y1);
      }
    }
    g.closePath();
  };
}

export function makeBrushes(K: AnimalKit) {
  const { lt, dk, rgba } = K;
  function bake(
    w: number,
    h: number,
    ax: number,
    ay: number,
    fn: Shape,
  ): Sprite {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * RES);
    c.height = Math.ceil(h * RES);
    const g = c.getContext("2d")!;
    g.scale(RES, RES);
    g.translate(ax, ay);
    g.lineJoin = "round";
    g.lineCap = "round";
    fn(g);
    return { c, w, h, ax, ay };
  }
  const ell = (
    g: Ctx,
    x: number,
    y: number,
    rx: number,
    ry: number,
    rot = 0,
  ) => {
    g.beginPath();
    g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
  };
  const dot = (g: Ctx, x: number, y: number, r: number) => {
    g.beginPath();
    g.arc(x, y, Math.max(0.05, r), 0, Math.PI * 2);
  };
  /** The outline: the part's own colour taken deep toward the ink. */
  const ink = (c: string) => dk(c, 0.62);
  /** Fill the current path and outline it. */
  function fillLine(
    g: Ctx,
    fill: string | CanvasGradient,
    line: string,
    lw: number,
  ) {
    g.fillStyle = fill;
    g.fill();
    g.strokeStyle = line;
    g.lineWidth = lw;
    g.stroke();
  }
  /** Top-lit body gradient: lit on top, the colour, shaded below. */
  function topLit(g: Ctx, c: string, y0: number, y1: number, k = 1) {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, lt(c, 0.28 * k));
    gr.addColorStop(0.5, c);
    gr.addColorStop(1, dk(c, 0.22 * k));
    return gr;
  }
  /** A soft patch of colour, gone at its rim. */
  function soft(
    g: Ctx,
    x: number,
    y: number,
    rx: number,
    ry: number,
    c: string,
    a: number,
    rot = 0,
  ) {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(rx, ry);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    gr.addColorStop(0, rgba(c, a));
    gr.addColorStop(0.45, rgba(c, a * 0.75));
    gr.addColorStop(1, rgba(c, 0));
    g.fillStyle = gr;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
  /** Paint inside a shape, then draw its outline over the paint. */
  function within(g: Ctx, shape: Shape, line: string, paint: Shape, lw = PEN) {
    g.save();
    shape(g);
    g.clip();
    paint(g);
    g.restore();
    if (!lw) return;
    shape(g);
    g.strokeStyle = line;
    g.lineWidth = lw;
    g.stroke();
  }
  /** Short strokes of fur or down, each lying the way `lie` says. */
  function fur(
    g: Ctx,
    o: {
      n: number;
      seed: number;
      box: [x0: number, y0: number, x1: number, y1: number];
      lie: (x: number, y: number) => number;
      ink: (x: number, y: number, r: number) => string | null;
      len?: [number, number];
      w?: number;
    },
  ) {
    const r = dice(o.seed),
      [x0, y0, x1, y1] = o.box,
      [l0, l1] = o.len ?? [1.8, 3.4];
    for (let i = 0; i < o.n; i++) {
      const x = x0 + r() * (x1 - x0),
        y = y0 + r() * (y1 - y0),
        c = o.ink(x, y, r()),
        a = o.lie(x, y) + (r() - 0.5) * 0.5,
        l = l0 + r() * (l1 - l0),
        bend = (r() - 0.5) * 0.5;
      if (!c) continue;
      g.strokeStyle = c;
      g.lineWidth = (o.w ?? 0.5) * (0.7 + r() * 0.6);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(
        x + Math.cos(a + bend) * l * 0.5,
        y + Math.sin(a + bend) * l * 0.5,
        x + Math.cos(a) * l,
        y + Math.sin(a) * l,
      );
      g.stroke();
    }
  }
  /** Wear what is painted so far away along a line, from whole at (x0, y0)
   *  to nothing at (x1, y1): a part that melts into the body under it. */
  function melt(g: Ctx, x0: number, y0: number, x1: number, y1: number) {
    g.save();
    g.globalCompositeOperation = "destination-out";
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, "rgba(0,0,0,0)");
    gr.addColorStop(1, "rgba(0,0,0,1)");
    g.fillStyle = gr;
    g.fillRect(-200, -200, 400, 400);
    g.restore();
  }
  /**
   * One glossy eye, as the pets have (pet-bodies.ts `eye`): dark, its
   * colour gleaming up from below, a lash line over it and two sparkles.
   */
  function eye(
    g: Ctx,
    x: number,
    y: number,
    rx: number,
    ry: number,
    iris: string,
    lash = true,
  ) {
    const gr = g.createLinearGradient(0, y - ry, 0, y + ry);
    gr.addColorStop(0, "#130e20");
    gr.addColorStop(0.5, "#241b38");
    gr.addColorStop(1, iris);
    g.fillStyle = gr;
    ell(g, x, y, rx, ry);
    g.fill();
    g.fillStyle = "rgba(12,8,22,.7)";
    ell(g, x, y - ry * 0.1, rx * 0.5, ry * 0.56);
    g.fill();
    if (lash) {
      g.strokeStyle = "#130e20";
      g.lineWidth = Math.max(0.45, rx * 0.34);
      g.beginPath();
      g.moveTo(x - rx * 1.05, y - ry * 0.12);
      g.quadraticCurveTo(x, y - ry * 1.36, x + rx * 1.05, y - ry * 0.12);
      g.stroke();
    }
    g.fillStyle = "#fff";
    dot(g, x + rx * 0.3, y - ry * 0.36, rx * 0.42);
    g.fill();
    g.globalAlpha *= 0.9;
    dot(g, x - rx * 0.34, y + ry * 0.4, rx * 0.17);
    g.fill();
    g.globalAlpha /= 0.9;
  }
  /** A closed eye: a happy arc with a lash. */
  function shut(g: Ctx, x: number, y: number, r: number, lw: number) {
    g.strokeStyle = "#2a1a14";
    g.lineWidth = lw;
    g.beginPath();
    g.arc(x, y - r * 0.4, r, 0.25, Math.PI - 0.25);
    g.stroke();
    g.beginPath();
    g.moveTo(x + r * 0.95, y + r * 0.1);
    g.lineTo(x + r * 1.35, y - r * 0.15);
    g.stroke();
  }
  return {
    bake,
    ell,
    dot,
    ink,
    fillLine,
    topLit,
    soft,
    within,
    fur,
    melt,
    eye,
    shut,
  };
}
export type Brushes = ReturnType<typeof makeBrushes>;
