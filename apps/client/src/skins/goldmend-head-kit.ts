import { GLAZE } from "./goldmend-look";
import { r1 } from "./goldmend-kit";
import { headSpan, layerX, skullTop, wrapBand, wrapBandLine } from "./head-fit";
import type { Kit } from "./modern-designs";
import { svgPoints } from "./svg-points";

/**
 * What the Goldmend head pieces (goldmend-heads.ts) are drawn with: where
 * the champion's own head-top piece sat, a gold band round the head, and an
 * angel's halo floating over it, its far arc behind the ears and its near
 * arc in front (CLAUDE.md, "Layer each piece by where it really is").
 */
export type Pt = [number, number];
export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
/** A head piece's parts by where they go: its own layer, over everything, under the ears. */
export interface HeadPieces {
  flame: string;
  hat: string;
  earsUnder: string;
}
/** What a head piece is drawn from. */
export interface HeadCtx {
  k: Kit;
  /** The champion's own head-top layer (`flame`), as drawn. */
  own: string;
  light: string;
  hot: string;
  /** The Awakening stage (1 – 3): a few head pieces change with it. */
  stage: number;
}

/**
 * The box of the first shape in some art, in the picture's units: its own
 * scale-and-move wrapper (the head's proportions) applied.
 */
export function boxOf(svg: string): Rect | null {
  const m = /^<g transform="matrix\(([^)]+)\)">/.exec(svg)?.[1];
  const [a, , , d, e, f] = m
    ? m.split(/[\s,]+/).map(Number)
    : [1, 0, 0, 1, 0, 0];
  const first = /<(path|ellipse|circle)\b[^>]*>/.exec(svg)?.[0];
  const pts = first ? svgPoints(first) : [];
  if (!pts.length) return null;
  const xs = pts.map(([x]) => a * x + e),
    ys = pts.map(([, y]) => d * y + f);
  return {
    x0: Math.min(...xs),
    y0: Math.min(...ys),
    x1: Math.max(...xs),
    y1: Math.max(...ys),
  };
}

/** A gold band round the head, `h` deep, its top's middle at y: ink, gold, a porcelain line, a dark gold line. */
export const goldBand = (k: Kit, y: number, h: number) =>
  wrapBand(k, y, h, GLAZE.gilt, k.ink, 0.8) +
  k.path(wrapBandLine(k, y, h, 0.5, 1.5), "none", GLAZE.white, 1.4) +
  k.path(wrapBandLine(k, y, h, 0.85, 1.5), "none", GLAZE.giltDark, 0.7);

/** A porcelain gem lit with the element's light, set in gold. */
export const gem = (
  k: Kit,
  x: number,
  y: number,
  r: number,
  light: string,
  hot: string,
) =>
  k.lume(
    "pulse",
    k.path(
      `M${r1(x)} ${r1(y - r * 1.4)}L${r1(x + r)} ${r1(y)}L${r1(x)} ${r1(y + r)}L${r1(x - r)} ${r1(y)}Z`,
      light,
      GLAZE.giltDark,
      0.7,
    ) + k.circle(x - r * 0.25, y - r * 0.45, r * 0.22, hot, "none", 0),
    3,
    light,
  );

/** One feather from (x, y) along angle a (radians): white glaze, a gold quill. */
export function feather(
  k: Kit,
  x: number,
  y: number,
  a: number,
  len: number,
  w: number,
  fill: string,
) {
  const dx = Math.cos(a),
    dy = Math.sin(a);
  const at = (al: number, ac: number) =>
    `${r1(x + dx * al - dy * ac)} ${r1(y + dy * al + dx * ac)}`;
  return (
    k.path(
      `M${at(0, -w * 0.22)}C${at(len * 0.35, -w * 0.62)} ${at(len * 0.92, -w * 0.58)} ${at(len, 0)}C${at(len * 0.92, w * 0.58)} ${at(len * 0.35, w * 0.62)} ${at(0, w * 0.22)}Z`,
      fill,
      k.ink,
      1,
    ) + k.line(`M${at(w * 0.3, 0)}L${at(len * 0.82, 0)}`, GLAZE.giltDark, 0.8)
  );
}

/**
 * An angel's halo floating over the head, clear of the skull: a tilted gold
 * ring, all of it on the layer drawn over every part of the head (owner,
 * 14 Dec: "vòng hào quang trên đầu ko được bị bộ phận phần đầu overlay"), so
 * no ear, antenna or crest ever covers any of it, in any view or stage.
 * `gems` draws the champion's mark on its near arc at (x, y). Marked
 * data-halo for the layering test.
 */
export function halo(
  { k, light, hot }: HeadCtx,
  gems?: (x: number, y: number) => string,
  /** The ring's widest half-width, to sit between tall ears (Astrabun's). */
  maxRx = 24,
  /** How much higher than usual it floats, where tall ears open wider. */
  lift = 0,
): Partial<HeadPieces> {
  const top = skullTop(k);
  const [a, b] = headSpan(k, top + 6);
  const cx = layerX(k, (a + b) / 2),
    cy = top - 10 - lift,
    rx = Math.min(maxRx, Math.max(Math.min(16, maxRx), (b - a) * 0.75)),
    ry = rx * 0.3;
  // One closed ellipse, never two arcs meeting at its ends (owner, 15 Dec:
  // "2 đầu corner nhìn như bị gãy chấp nối lại với nhau"): both halves are
  // on this one layer over the head anyway.
  const ellipse = `M${r1(cx - rx)} ${r1(cy)}A${r1(rx)} ${r1(ry)} 0 1 0 ${r1(cx + rx)} ${r1(cy)}A${r1(rx)} ${r1(ry)} 0 1 0 ${r1(cx - rx)} ${r1(cy)}Z`;
  const ring = (d: string) =>
    k.lume("pulse", k.line(d, light, 5.6), 4, light) +
    k.line(d, k.ink, 3.8) +
    k.line(d, GLAZE.gilt, 2.4) +
    k.line(d, GLAZE.white, 0.6);
  const marks = gems
    ? k.side
      ? gems(cx + k.side * rx * 0.55, cy + ry * 0.85)
      : [-0.6, 0, 0.6]
          .map((u) => gems(cx + u * rx, cy + ry * Math.sqrt(1 - u * u)))
          .join("")
    : gem(k, cx, cy + ry, 2.6, light, hot);
  return {
    hat:
      `<g data-halo="far">${ring(ellipse)}</g>` +
      `<g data-halo="near">${k.back ? "" : marks}</g>`,
  };
}
