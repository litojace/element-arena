// @ts-nocheck
/*
 * The Plaza's pen (DEMO, 6 Dec: players see no change). The Lobby dens draw
 * every ink line at INK_LINE (0.6) of the width it names (lobby-dens/kit.ts
 * thinInk); champions and pets at 0.8 (art-outline.ts). The Plaza is painted
 * on canvases, not SVG, so the same rule runs on the 2D context instead:
 *
 * - An ink line is a dark stroke: its colour's lightness (CIE L*) at or
 *   under INK_LIGHTNESS. The Plaza's outlines are each part's own colour
 *   taken deep toward the ink (gfx-animals.ts `ink`, gfx.ts dk(..)), so
 *   "dark", not one exact ink colour. Its width is multiplied by the pen.
 * - Light lines (white shines, grass blades, the kerb's top) and gradient
 *   strokes keep their size, as in the dens.
 * - An ink line followed straight away by a coloured line at least half as
 *   wide (a dog's neck, a rope, a band) is that line's outline: only the ink
 *   showing past the colour thins (thinInk's rule), so the rim stays.
 * - Text outlines (strokeText) are for reading and keep their size.
 *
 * The switch: `?plazaInk=0.6` in the address, or window.__plazaInk before
 * the Plaza loads. Without either, nothing is installed.
 */
import { INK_LINE } from "../lobby-dens/kit";

export { INK_LINE };
/** CIE L* at or under which a stroke counts as ink. */
export const INK_LIGHTNESS = 42;

const cache = new Map<string, boolean>();
/** Whether a canvas stroke style is ink (a dark colour). */
export function isInk(style: unknown): boolean {
  if (typeof style !== "string") return false;
  let hit = cache.get(style);
  if (hit !== undefined) return hit;
  let r = 0,
    g = 0,
    b = 0;
  const m = style.match(/^#([0-9a-f]{6})/i);
  if (m) {
    const v = parseInt(m[1], 16);
    r = v >> 16;
    g = (v >> 8) & 255;
    b = v & 255;
  } else {
    const p = style.match(/rgba?\(([^)]*)\)/);
    if (!p) return (cache.set(style, false), false);
    [r, g, b] = p[1].split(",").map(Number);
  }
  const ch = (v: number) => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const Y = 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
  const L = Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y;
  hit = L <= INK_LIGHTNESS;
  if (cache.size > 4000) cache.clear();
  cache.set(style, hit);
  return hit;
}

/** The width an ink line of width `w` is drawn at, over a coloured line `inner` wide (0: none). */
export function inkWidth(w: number, k: number, inner = 0) {
  return inner > 0 && inner < w && inner * 2 >= w
    ? inner + (w - inner) * k
    : w * k;
}

const PATH_OPS = [
  "moveTo",
  "lineTo",
  "bezierCurveTo",
  "quadraticCurveTo",
  "arc",
  "arcTo",
  "ellipse",
  "rect",
  "roundRect",
  "closePath",
];
const PAINT_OPS = [
  "fill",
  "fillRect",
  "strokeRect",
  "fillText",
  "strokeText",
  "drawImage",
  "putImageData",
  "clearRect",
];

/**
 * Put the pen on every 2D context (the demo's switch). Each context keeps a
 * copy of the path it is building, so an ink outline can be drawn again at
 * its outline width once the coloured line over it shows up.
 */
export function installPlazaInk(k: number) {
  const P = CanvasRenderingContext2D.prototype as any;
  if (P.__plazaInk !== undefined) return;
  P.__plazaInk = k;
  const orig: Record<string, Function> = {};
  for (const name of ["beginPath", "stroke", ...PATH_OPS, ...PAINT_OPS])
    orig[name] = P[name];
  P.beginPath = function () {
    this.__path = new Path2D();
    this.__at = this.getTransform();
    return orig.beginPath.call(this);
  };
  for (const name of PATH_OPS)
    P[name] = function (...a: any[]) {
      if (this.__path && this.__path[name]) this.__path[name](...a);
      return orig[name].apply(this, a);
    };
  for (const name of PAINT_OPS)
    P[name] = function (...a: any[]) {
      this.__last = null;
      return orig[name].apply(this, a);
    };
  P.stroke = function (...a: any[]) {
    const style = this.strokeStyle,
      w = this.lineWidth,
      last = this.__last;
    this.__last = null;
    if (isInk(style)) {
      this.lineWidth = w * k;
      orig.stroke.apply(this, a);
      this.lineWidth = w;
      const path = a[0] instanceof Path2D ? a[0] : this.__path;
      if (path)
        this.__last = {
          path,
          w,
          style,
          at: a[0] instanceof Path2D ? this.getTransform() : this.__at,
          alpha: this.globalAlpha,
        };
      return;
    }
    // A coloured line straight over an ink one, at least half as wide: the
    // ink was its outline, so draw the ink again at the outline's width.
    if (last && typeof style === "string" && w < last.w && w * 2 >= last.w) {
      const now = this.getTransform();
      this.save();
      this.setTransform(last.at);
      this.strokeStyle = last.style;
      this.globalAlpha = last.alpha;
      this.lineWidth = inkWidth(last.w, k, w);
      orig.stroke.call(this, last.path);
      this.restore();
      this.setTransform(now);
    }
    return orig.stroke.apply(this, a);
  };
}

/** The pen the demo asked for, or 1 (no change). */
export function plazaInkAsked(): number {
  if (typeof window === "undefined") return 1;
  const w = (window as any).__plazaInk;
  const q = Number(new URLSearchParams(location.search).get("plazaInk"));
  const k = Number(w ?? (q || 1));
  return k > 0 && k < 1 ? k : 1;
}

const asked = plazaInkAsked();
if (asked !== 1 && typeof CanvasRenderingContext2D !== "undefined")
  installPlazaInk(asked);
