import type { CharacterId } from "@arena/shared";
import { GLAZE } from "./goldmend-look";
import { r1 } from "./goldmend-kit";
import type { Kit } from "./modern-designs";
import { redesignOf } from "../champion-redesign/registry";
import { mainShape, svgPoints } from "./svg-points";

/**
 * What the Goldmend pieces (goldmend-pieces.ts) and restyles
 * (goldmend-restyle.ts) are drawn with: where the old part sat (`measure`),
 * the set's paints, and the shared strokes: a feather, a raised gold rim.
 */
export type Pt = [number, number];
export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export interface Box extends Rect {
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
export const PALE = "#eef0f5";

/**
 * The main shape read with only its outermost group applied. A right-hand
 * view is a mirror image inside another group, so pieces placed by this sit
 * on the wrong side there (Glacelle's flap, Halcyra's wing, Mystowl's gem).
 */
function outerShape(svg: string): [number, number][] | null {
  const m = /^<g transform="matrix\(([^)]+)\)">/.exec(svg)?.[1];
  const [a, , , d, e, f] = m
    ? m.split(/[\s,]+/).map(Number)
    : [1, 0, 0, 1, 0, 0];
  const first = /<(path|ellipse|circle)\b[^>]*>/.exec(svg)?.[0];
  return first
    ? svgPoints(first).map(([x, y]) => [a * x + e, d * y + f])
    : null;
}
/**
 * Where a champion's own part sits, for the piece that takes its place. The
 * drawings players see keep the reading they were made with until that is
 * put right on main, on its own.
 */
export const partShape = (svg: string, id: CharacterId) =>
  redesignOf(id) ? mainShape(svg) : outerShape(svg);
/**
 * Where a layer's own part sits, in canvas units (every group round it
 * applied): the box of its main shape (its first), and that shape's first
 * point (a tail's root, an arm's shoulder).
 */
export function measure(drawn: string, id: CharacterId): Box | null {
  // The part's own art: a skin's pattern laid over it comes after, masked.
  const main = partShape(drawn.split("<mask")[0], id);
  return main?.length ? { ...boxOf(main), start: main[0] } : null;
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

/** A raised gold rim round an outline: ink, gold, a white glint inside. */
export const rim = (d: string, grown: boolean) =>
  path(d, "none", INK, grown ? 5 : 4.4) +
  path(d, "none", GLAZE.gilt, grown ? 3.2 : 2.6) +
  path(d, "none", GLAZE.white, 0.7, ' opacity=".8"');
