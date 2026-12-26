import { RULES } from "@arena/shared";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import {
  rng,
  valueNoise,
  fbm,
  hex,
  mix,
  css,
  ramp,
  lerp,
  clamp01,
  type RGB,
} from "../world-art/kit";
import type { Ctx, Rect } from "./types";

/**
 * Painting tools the redesigned courts share: the same camera and sun as the
 * raid worlds (world-art/), so a court and a raid read as one game.
 *
 *  - K: the camera's squash of the ground (a ground circle of radius r is
 *    drawn r wide and r·K tall).
 *  - A point z px above the ground is drawn z px above its ground spot.
 *  - SUN: a point at height z casts its shadow z·SUN from its foot (light
 *    from the upper left).
 */
export { rng, valueNoise, fbm, hex, mix, css, ramp, lerp, clamp01 };
export type { RGB, Ctx, Rect };

export const W = RULES.width,
  H = RULES.height;
export const K = WORLD_ART.groundY;
export const SUN = WORLD_ART.sun;
export const SHADOW = WORLD_ART.shadow;
/** The back wall's foot, painted on the floor just above the walkable area. */
export const WALL_FOOT = RULES.radius - 2;

export function ellipse(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot = 0,
) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
}
/** A ground circle of radius r (squashed by the camera). */
export const groundCircle = (c: Ctx, x: number, y: number, r: number) =>
  ellipse(c, x, y, r, r * K);

export function poly(c: Ctx, pts: readonly (readonly [number, number])[]) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
}
export function hull(pts: [number, number][]) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: number[], a: number[], b: number[]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: [number, number][] = [],
    upper: [number, number][] = [];
  for (const q of p) {
    while (
      lower.length >= 2 &&
      cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0
    )
      lower.pop();
    lower.push(q);
  }
  for (const q of [...p].reverse()) {
    while (
      upper.length >= 2 &&
      cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0
    )
      upper.pop();
    upper.push(q);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/**
 * Every shadow drawn solid into one layer, then blurred onto the ground once,
 * so overlaps never stack darker. Works at any bake scale.
 */
export function shadowLayer(
  c: Ctx,
  draw: (s: Ctx) => void,
  alpha: number = SHADOW.alpha,
  blur: number = SHADOW.blur,
  tint = "20,24,12",
) {
  // Blurred shadows are soft: worked out at half the canvas's resolution.
  const q = 0.5;
  const t = c.getTransform();
  const k = (Math.hypot(t.a, t.b) || 1) * q;
  const cw = Math.ceil(c.canvas.width * q),
    ch = Math.ceil(c.canvas.height * q);
  const solid = document.createElement("canvas");
  solid.width = cw;
  solid.height = ch;
  const s = solid.getContext("2d")!;
  s.setTransform(t.a * q, t.b * q, t.c * q, t.d * q, t.e * q, t.f * q);
  s.fillStyle = "#000";
  s.strokeStyle = "#000";
  draw(s);
  const soft = document.createElement("canvas");
  soft.width = cw;
  soft.height = ch;
  const b = soft.getContext("2d")!;
  b.shadowColor = `rgba(${tint},${alpha})`;
  b.shadowBlur = blur * k;
  b.shadowOffsetX = cw + 100;
  b.drawImage(solid, -(cw + 100), 0);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.imageSmoothingQuality = "high";
  c.drawImage(soft, 0, 0, c.canvas.width, c.canvas.height);
  c.restore();
  solid.width = solid.height = soft.width = soft.height = 0;
}
/** The ground shadow of a box standing on `base` (a ground rect), z tall. */
export function boxShadow(s: Ctx, base: Rect, z: number) {
  const dx = SUN.x * z,
    dy = SUN.y * z;
  const foot: [number, number][] = [
    [base.x, base.y],
    [base.x + base.w, base.y],
    [base.x + base.w, base.y + base.h],
    [base.x, base.y + base.h],
  ];
  poly(
    s,
    hull([
      ...foot,
      ...foot.map(([x, y]) => [x + dx, y + dy] as [number, number]),
    ]),
  );
  s.fill();
}
/** The ground darkens right where something stands on it. */
export function contact(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  depth: number,
  alpha: number,
  tint = "25,20,10",
) {
  const g = c.createLinearGradient(0, y, 0, y + depth);
  g.addColorStop(0, `rgba(${tint},${alpha})`);
  g.addColorStop(1, `rgba(${tint},0)`);
  c.fillStyle = g;
  c.fillRect(x - 4, y, w + 8, depth);
}
/** A soft round light or shade (additive with "lighter"). */
export function blob(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: RGB,
  alpha: number,
) {
  c.save();
  c.translate(x, y);
  c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, css(color, alpha));
  g.addColorStop(1, css(color, 0));
  c.fillStyle = g;
  c.fillRect(-rx, -rx, rx * 2, rx * 2);
  c.restore();
}
export function glow(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: RGB,
  alpha: number,
) {
  c.save();
  c.globalCompositeOperation = "lighter";
  blob(c, x, y, rx, ry, color, alpha);
  c.restore();
}

/**
 * A texture painted texel by texel over a world rect, at `cell` world px per
 * texel, smoothed up (big areas stay cheap to bake).
 */
export function texture(
  c: Ctx,
  x0: number,
  y0: number,
  w: number,
  h: number,
  cell: number,
  color: (wx: number, wy: number) => RGB | [number, number, number, number],
) {
  drawTexels(c, finish(texelStages(x0, y0, w, h, cell, 1, color)));
}

/** A texture's texels, worked out (texelStages) and not yet drawn. */
export interface Texels {
  x0: number;
  y0: number;
  cell: number;
  img: ImageData;
}
/**
 * texture()'s pure work in `parts` stages (Prepare): its texels a band of
 * rows at a time, in the same order. No canvas is touched.
 */
export function* texelStages(
  x0: number,
  y0: number,
  w: number,
  h: number,
  cell: number,
  parts: number,
  color: (wx: number, wy: number) => RGB | [number, number, number, number],
): Generator<void, Texels, undefined> {
  const tw = Math.max(1, Math.ceil(w / cell)),
    th = Math.max(1, Math.ceil(h / cell));
  const img = new ImageData(tw, th);
  for (let part = 0; part < parts; part++) {
    if (part) yield;
    const j1 = Math.round((th * (part + 1)) / parts);
    for (let j = Math.round((th * part) / parts); j < j1; j++)
      for (let i = 0; i < tw; i++) {
        const col = color(x0 + (i + 0.5) * cell, y0 + (j + 0.5) * cell);
        const k = (j * tw + i) * 4;
        img.data[k] = col[0];
        img.data[k + 1] = col[1];
        img.data[k + 2] = col[2];
        img.data[k + 3] = col.length > 3 ? (col as number[])[3] : 255;
      }
  }
  return { x0, y0, cell, img };
}
/** texture()'s canvas calls: worked-out texels smoothed up onto the picture. */
export function drawTexels(c: Ctx, { x0, y0, cell, img }: Texels) {
  const cv = document.createElement("canvas");
  cv.width = img.width;
  cv.height = img.height;
  const g = cv.getContext("2d")!;
  g.putImageData(img, 0, 0);
  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.drawImage(cv, x0, y0, img.width * cell, img.height * cell);
  c.restore();
  cv.width = cv.height = 0;
}
/** Run pure work over frames to its end now (Prepare): what it returns. */
export function finish<T>(stages: Generator<void, T, undefined>): T {
  for (;;) {
    const step = stages.next();
    if (step.done) return step.value;
  }
}

/** Fine speckle over a rect: n dots of the two colours (dust, grit, pores). */
export function speckle(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  w: number,
  h: number,
  n: number,
  light: string,
  dark: string,
  size = 1.2,
) {
  for (let i = 0; i < n; i++) {
    c.fillStyle = r() < 0.5 ? light : dark;
    const s = size * (0.5 + r());
    c.fillRect(x + r() * w, y + r() * h, s, s * 0.8);
  }
}

/** A colour grade (soft-light, light from the upper left) over a rect. */
export function grade(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  from: RGB,
  to: RGB,
  alpha: number,
) {
  c.save();
  c.globalCompositeOperation = "soft-light";
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, css(from, alpha));
  g.addColorStop(1, css(to, alpha));
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.restore();
}
/** Darken toward a rect's edges (a lens's falloff), centred on (cx, cy). */
export function vignette(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  cx: number,
  cy: number,
  inner: number,
  outer: number,
  edge: RGB,
  alpha: number,
) {
  const g = c.createRadialGradient(cx, cy, inner, cx, cy, outer);
  g.addColorStop(0, css(edge, 0));
  g.addColorStop(1, css(edge, alpha));
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

/**
 * A slender leaf from (x, y) toward angle a (radians, 0 = right), length l,
 * width wd: two curves meeting at a point, a lighter midrib.
 */
export function leaf(
  c: Ctx,
  x: number,
  y: number,
  a: number,
  l: number,
  wd: number,
  fill: string,
  rib?: string,
  bend = 0.15,
) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(l * 0.45, -wd - l * bend, l, -l * bend * 1.6);
  c.quadraticCurveTo(l * 0.5, wd - l * bend * 0.4, 0, 0);
  c.fillStyle = fill;
  c.fill();
  if (rib) {
    c.beginPath();
    c.moveTo(1, 0);
    c.quadraticCurveTo(l * 0.5, -l * bend * 0.7, l * 0.92, -l * bend * 1.45);
    c.strokeStyle = rib;
    c.lineWidth = Math.max(0.5, wd * 0.18);
    c.stroke();
  }
  c.restore();
}

/**
 * A cylinder seen from above and in front (a lantern's tiers, a drum, a
 * post): a body from the top ellipse at yTop down to the bottom one at
 * yBottom, lit from the left, and its top face.
 */
export function drum(
  c: Ctx,
  cx: number,
  yTop: number,
  yBottom: number,
  rx: number,
  ry: number,
  side: [light: string, dark: string],
  top: string,
) {
  const g = c.createLinearGradient(cx - rx, 0, cx + rx, 0);
  g.addColorStop(0, side[0]);
  g.addColorStop(0.35, side[0]);
  g.addColorStop(1, side[1]);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(cx - rx, yTop);
  c.lineTo(cx - rx, yBottom);
  c.ellipse(cx, yBottom, rx, ry, 0, Math.PI, 0, true);
  c.lineTo(cx + rx, yTop);
  c.closePath();
  c.fill();
  ellipse(c, cx, yTop, rx, ry);
  c.fillStyle = top;
  c.fill();
}

/**
 * Paint into a layer the size of `c` (same transform), then lay it on `c`
 * at `alpha`: strokes that overlap stay one even tone (ink, paint, tape).
 */
export function layer(
  c: Ctx,
  draw: (l: Ctx) => void,
  alpha = 1,
  composite: GlobalCompositeOperation = "source-over",
) {
  const t = c.getTransform();
  const cv = document.createElement("canvas");
  cv.width = c.canvas.width;
  cv.height = c.canvas.height;
  const l = cv.getContext("2d")!;
  l.setTransform(t);
  draw(l);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = alpha;
  c.globalCompositeOperation = composite;
  c.drawImage(cv, 0, 0);
  c.restore();
  cv.width = cv.height = 0;
}

/**
 * A cushion of moss about s px across: a soft shadow, then many small tufts
 * in mixed greens, lit on their upper left.
 */
export function moss(
  c: Ctx,
  r: () => number,
  x: number,
  y: number,
  s: number,
  greens: readonly string[],
) {
  ellipse(c, x + s * 0.12, y + s * 0.18, s * 0.55, s * 0.32);
  c.fillStyle = "rgba(12,18,6,0.3)";
  c.fill();
  const n = Math.max(5, Math.round(s * 1.4));
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2,
      d = Math.sqrt(r()) * s * 0.45;
    const tx = x + Math.cos(a) * d,
      ty = y + Math.sin(a) * d * 0.6,
      ts = s * (0.1 + r() * 0.12);
    ellipse(c, tx, ty, ts, ts * 0.8);
    c.fillStyle = greens[i % greens.length];
    c.fill();
    ellipse(c, tx - ts * 0.3, ty - ts * 0.3, ts * 0.45, ts * 0.35);
    c.fillStyle = "rgba(220,240,160,0.3)";
    c.fill();
  }
}
