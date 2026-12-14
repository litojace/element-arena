import { GLAZE } from "./goldmend-look";
import { r1 } from "./goldmend-kit";
import type { Kit } from "./modern-designs";
import { svgPoints } from "./svg-points";

/**
 * What the Goldmend pieces (goldmend-pieces.ts) are drawn with: where the
 * old part sat (`measure`), the set's paints, and the shared strokes: a
 * feather, tiers of scalloped feathers, a raised gold rim, a mended crack.
 */
export type Pt = [number, number];
export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export interface Box extends Rect {
  /** Everything the layer draws. */
  all: Rect;
  /** The main shape's first point (a tail's root, an arm's shoulder). */
  start: Pt;
}
/** What a piece is drawn from: the old part's box, the view's kit, a clip id, the stage. */
export interface Place {
  box: Box;
  k: Kit;
  id: string;
  grown: boolean;
}

export const INK = GLAZE.ink;
export const DEEP = "#c9a24e";
export const IVORY = "#f1e6c8";
export const PALE = "#eef0f5";

/**
 * Where a layer's own part sits, in canvas units (the layer's own
 * scale-and-move wrapper applied): the box of its main shape (its first),
 * the box of everything the part draws, and the first shape's first point
 * (a tail's root, an arm's shoulder).
 */
export function measure(drawn: string): Box | null {
  // The part's own art: a skin's pattern laid over it comes after, masked.
  const layer = drawn.split("<mask")[0];
  const m = /^<g transform="matrix\(([^)]+)\)">/.exec(layer)?.[1];
  const [a, , , d, e, f] = m
    ? m.split(/[\s,]+/).map(Number)
    : [1, 0, 0, 1, 0, 0];
  const toCanvas = (pts: Pt[]) =>
    pts.map(([x, y]): Pt => [a * x + e, d * y + f]);
  const first = /<(path|ellipse)\b[^>]*>/.exec(layer)?.[0];
  const main = first ? toCanvas(svgPoints(first)) : [];
  if (!main.length) return null;
  return {
    ...boxOf(main),
    all: boxOf(toCanvas(svgPoints(layer))),
    start: main[0],
  };
}
export function boxOf(pts: Pt[]): Rect {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  return {
    x0: Math.min(...xs),
    y0: Math.min(...ys),
    x1: Math.max(...xs),
    y1: Math.max(...ys),
  };
}

export const P = (x: number, y: number) => `${r1(x)} ${r1(y)}`;
export const path = (
  d: string,
  fill: string,
  stroke: string = INK,
  width = 1.1,
  extra = "",
) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
export const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${P(cx - rx, cy)}A${r1(rx)} ${r1(ry)} 0 1 0 ${P(cx + rx, cy)}A${r1(rx)} ${r1(ry)} 0 1 0 ${P(cx - rx, cy)}Z`;
export const clipped = (id: string, outline: string, art: string) =>
  `<clipPath id="${id}"><path d="${outline}"/></clipPath><g clip-path="url(#${id})">${art}</g>`;

/** One feather from (x, y) along angle `a` (radians), round-tipped, a gold quill. */
export function feather(
  x: number,
  y: number,
  a: number,
  len: number,
  w: number,
  fill: string,
) {
  const dx = Math.cos(a),
    dy = Math.sin(a),
    nx = -dy,
    ny = dx;
  const at = (al: number, ac: number) =>
    P(x + dx * al + nx * ac, y + dy * al + ny * ac);
  return (
    path(
      `M${at(0, -w * 0.22)}C${at(len * 0.35, -w * 0.62)} ${at(len * 0.92, -w * 0.58)} ${at(len, 0)}C${at(len * 0.92, w * 0.58)} ${at(len * 0.35, w * 0.62)} ${at(0, w * 0.22)}Z`,
      fill,
      INK,
      1,
    ) +
    `<path d="M${at(w * 0.3, 0)}L${at(len * 0.82, 0)}" fill="none" stroke="${GLAZE.giltDark}" stroke-width="0.8" stroke-linecap="round"/>`
  );
}

/**
 * Tiers of scalloped feathers over a box, the top tier last (it lies over
 * the one below), each tier's fill from `fills` in turn, its feathers'
 * edges in gold; `pointed` gives each scallop a leaf's point.
 */
export function tiers(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  rows: number,
  across: number,
  fills: string[],
  pointed = false,
) {
  let out = "";
  const h = (y1 - y0) / rows;
  for (let r = rows - 1; r >= 0; r--) {
    const top = y0 + r * h - h * 0.2,
      edge = y0 + (r + 1) * h,
      n = across + 1,
      w = (x1 - x0) / across,
      left = x0 - (r % 2 ? w / 2 : w);
    let tips = "";
    for (let i = 0; i < n + 1; i++) {
      const a = left + i * w,
        b = a + w;
      tips += pointed
        ? `Q${P(a + w * 0.1, edge + h * 0.55)} ${P(a + w / 2, edge + h * 0.62)}Q${P(b - w * 0.1, edge + h * 0.55)} ${P(b, edge)}`
        : `Q${P(a, edge + h * 0.62)} ${P(a + w / 2, edge + h * 0.62)}Q${P(b, edge + h * 0.62)} ${P(b, edge)}`;
    }
    const right = left + (n + 1) * w;
    out += path(
      `M${P(left, top)}L${P(left, edge)}${tips}L${P(right, top)}Z`,
      fills[r % fills.length],
      INK,
      1,
    );
    out += `<path d="M${P(left, edge - 1.2)}${tips.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${x} ${r1(+y - 1.2)}`)}" fill="none" stroke="${GLAZE.gilt}" stroke-width="0.9" stroke-linecap="round"/>`;
  }
  return out;
}

/** A raised gold rim round an outline: ink, gold, a white glint inside. */
export const rim = (d: string, grown: boolean) =>
  path(d, "none", INK, grown ? 5 : 4.4) +
  path(d, "none", GLAZE.gilt, grown ? 3.2 : 2.6) +
  path(d, "none", GLAZE.white, 0.7, ' opacity=".8"');

/** A gold-mended crack down a piece, the set's mark. */
export function mend(x: number, y0: number, y1: number) {
  const h = y1 - y0;
  const d = `M${P(x, y0)}L${P(x + 3, y0 + h * 0.3)}L${P(x - 2, y0 + h * 0.55)}L${P(x + 2, y0 + h * 0.8)}`;
  return (
    path(d, "none", GLAZE.giltDark, 2.2) + path(d, "none", GLAZE.gilt, 1.1)
  );
}
