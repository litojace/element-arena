/**
 * A panel's backdrop in three layers at three depths, painted once when
 * the comic opens (CLAUDE.md: pictures, never drawn again in a frame):
 *
 * - far: the sky with the morning sun low behind you, and the Vale's
 *   horizon: amber-seamed cliffs and, small in the middle, the Coliseum
 *   with its gates shut (the Coliseum's own world, world-art/coliseum.ts:
 *   "a dusty plain ... faceted rocks and amber crystals");
 * - middle: the road east between pale grass, with the Plaza's own pines
 *   (hub-art/gfx.ts), where the cast stands;
 * - near: what frames the shot in front of the cast (a grass tuft and a
 *   pebble; clods of dirt in the air when the ground bursts).
 *
 * The camera moves the layers by their depth (story.css): far least, near
 * most. A close shot paints far and middle softened, out of focus.
 * Coloured from the comic's element and Poster's paper, ink and gold.
 */
import { GFX } from "../../hub-art/gfx";
import type { ComicBackdrop } from "./comic-types";

export type Rgb = [number, number, number];
/** The panel's colours, resolved to RGB (a token can be any CSS colour). */
export interface BackdropColours {
  el: Rgb;
  paper: Rgb;
  ink: Rgb;
  /** The sun's warm light (Poster's gold). */
  sun: Rgb;
}

/** A CSS colour as RGB, through a canvas (works for oklch() too). */
export function rgbOf(css: string): Rgb {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return [0, 0, 0];
  g.fillStyle = css;
  g.fillRect(0, 0, 1, 1);
  const [r, gr, b] = g.getImageData(0, 0, 1, 1).data;
  return [r, gr, b];
}

/** `a` blended with `b`, `k` of a. */
const blend = (a: Rgb, b: Rgb, k: number): Rgb =>
  a.map((v, i) => Math.round(v * k + b[i] * (1 - k))) as Rgb;
const css = (c: Rgb, a = 1) => `rgba(${c.join(",")},${a})`;
const mix = (a: Rgb, b: Rgb, k: number) => css(blend(a, b, k));

/** A small seeded random, so a panel paints the same every time. */
function seeded(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Where the horizon and the road sit, as parts of the panel's height. */
export const HORIZON = 0.56;
export const ROAD_TOP = 0.74;
export const ROAD_BOTTOM = 0.9;

/** How deep each layer is: how much of the camera's pan it follows. */
export const LAYER_DEPTH = { far: 0.2, mid: 1, near: 1.6 } as const;
export type LayerName = keyof typeof LAYER_DEPTH;

/** Which layers each backdrop paints (near goes in front of the cast). */
export const BACKDROP_LAYERS: Readonly<Record<ComicBackdrop, LayerName[]>> = {
  "vale-wide": ["far", "mid", "near"],
  "vale-medium": ["far", "mid"],
  "vale-close": ["far", "mid"],
  burst: ["near"],
  close: [],
};

/** A backdrop of the Vale (sky, horizon and road), not a burst or a plain close-up. */
export const isVale = (b: ComicBackdrop) => b.startsWith("vale-");

function canvasOf(width: number, height: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(width));
  c.height = Math.max(1, Math.round(height));
  const g = c.getContext("2d");
  if (!g)
    throw new Error(
      `comic-backdrops: no 2D context for a ${c.width}×${c.height} layer`,
    );
  return { c, g };
}

/** Line width for a layer's ink, by its height (thin, like the dens'). */
const pen = (h: number) => Math.max(1, h / 240);

/** Far: sky, sun, cliffs with amber seams, the Coliseum small and shut. */
function far(w: number, h: number, col: BackdropColours, seed: number) {
  const { c, g } = canvasOf(w, h);
  const rnd = seeded(seed);
  const horizon = h * HORIZON;
  // The sky: warm near the horizon, paler up high; the sun low on the left.
  const sky = g.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, mix(col.paper, col.el, 0.9));
  sky.addColorStop(1, mix(col.sun, col.paper, 0.38));
  g.fillStyle = sky;
  g.fillRect(0, 0, w, horizon + 2);
  const sun = g.createRadialGradient(
    w * 0.06,
    horizon * 0.92,
    0,
    w * 0.06,
    horizon * 0.92,
    h * 0.8,
  );
  sun.addColorStop(0, css(col.sun, 0.6));
  sun.addColorStop(1, css(col.sun, 0));
  g.fillStyle = sun;
  g.fillRect(0, 0, w, horizon + 2);
  g.lineJoin = "round";
  g.lineWidth = pen(h);
  const edge = mix(col.el, col.ink, 0.5);
  // Cliffs either side, flat-topped, with amber seams.
  const cliff = (x0: number, x1: number, top: number) => {
    const d = x1 - x0;
    g.beginPath();
    g.moveTo(x0, horizon);
    g.lineTo(x0 + d * 0.08, top + h * 0.02);
    g.lineTo(x0 + d * 0.2, top);
    g.lineTo(x0 + d * 0.72, top + h * 0.01);
    g.lineTo(x0 + d * 0.86, top + h * 0.05);
    g.lineTo(x1, horizon);
    g.closePath();
    g.fillStyle = mix(col.el, col.paper, 0.62);
    g.fill();
    g.strokeStyle = edge;
    g.stroke();
    for (let i = 0; i < 3; i++) {
      const x = x0 + d * (0.25 + i * 0.2 + rnd() * 0.08);
      const y = top + (horizon - top) * (0.35 + rnd() * 0.4);
      const s = h * 0.018;
      g.beginPath();
      g.moveTo(x, y - s * 1.6);
      g.lineTo(x + s, y);
      g.lineTo(x, y + s * 0.8);
      g.lineTo(x - s, y);
      g.closePath();
      g.fillStyle = mix(col.sun, col.el, 0.7);
      g.fill();
      g.strokeStyle = edge;
      g.stroke();
    }
  };
  cliff(-w * 0.02, w * 0.3, horizon - h * 0.16);
  cliff(w * 0.68, w * 1.02, horizon - h * 0.19);
  // The Coliseum, small on the horizon: a round drum seen side on (its
  // top a shallow arc), two tiers of arches, the great gate shut.
  const cx = w * 0.52,
    cw = Math.min(w * 0.24, h * 0.56),
    ch = h * 0.11,
    top = horizon - ch,
    rise = ch * 0.22;
  const drum = () => {
    g.beginPath();
    g.moveTo(cx - cw / 2, horizon);
    g.lineTo(cx - cw / 2, top + rise);
    g.quadraticCurveTo(cx, top - rise, cx + cw / 2, top + rise);
    g.lineTo(cx + cw / 2, horizon);
    g.closePath();
  };
  drum();
  g.fillStyle = mix(col.el, col.paper, 0.5);
  g.fill();
  g.strokeStyle = edge;
  g.stroke();
  // Its upper rim, a darker band along the arc.
  g.save();
  drum();
  g.clip();
  g.fillStyle = mix(col.el, col.ink, 0.78);
  g.beginPath();
  g.moveTo(cx - cw / 2, top + rise + ch * 0.12);
  g.quadraticCurveTo(
    cx,
    top - rise + ch * 0.12,
    cx + cw / 2,
    top + rise + ch * 0.12,
  );
  g.lineTo(cx + cw / 2, top - rise);
  g.lineTo(cx - cw / 2, top - rise);
  g.closePath();
  g.fill();
  // Two tiers of arches, following the drum's curve, darker below.
  const arches = 9;
  for (const [row, k] of [
    [0.32, 0.7],
    [0.62, 0.62],
  ] as const)
    for (let i = 0; i < arches; i++) {
      const ax = cx - cw / 2 + (cw / arches) * (i + 0.5);
      if (row > 0.5 && Math.abs(i - (arches - 1) / 2) < 1) continue;
      const curve = rise * (1 - ((ax - cx) / (cw / 2)) ** 2);
      const ay = top + rise + ch * row - curve * 0.6;
      const aw = (cw / arches) * 0.46,
        ah = ch * 0.2;
      g.fillStyle = mix(col.el, col.ink, k);
      g.beginPath();
      g.moveTo(ax - aw / 2, ay + ah);
      g.lineTo(ax - aw / 2, ay + aw / 2);
      g.arc(ax, ay + aw / 2, aw / 2, Math.PI, 0);
      g.lineTo(ax + aw / 2, ay + ah);
      g.closePath();
      g.fill();
    }
  g.restore();
  // The great gate, shut: two leaves meeting in the middle.
  const gw = (cw / arches) * 1.5,
    gh = ch * 0.46;
  g.fillStyle = mix(col.el, col.ink, 0.42);
  g.beginPath();
  g.moveTo(cx - gw / 2, horizon);
  g.lineTo(cx - gw / 2, horizon - gh + gw / 2);
  g.arc(cx, horizon - gh + gw / 2, gw / 2, Math.PI, 0);
  g.lineTo(cx + gw / 2, horizon);
  g.closePath();
  g.fill();
  g.stroke();
  g.beginPath();
  g.moveTo(cx, horizon - gh);
  g.lineTo(cx, horizon);
  g.stroke();
  // Pennants on the rim.
  for (const px of [cx - cw * 0.32, cx, cx + cw * 0.32]) {
    const py = top + rise - rise * 2 * (1 - ((px - cx) / (cw / 2)) ** 2) * 0.5;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(px, py - ch * 0.42);
    g.stroke();
    g.beginPath();
    g.moveTo(px, py - ch * 0.42);
    g.lineTo(px + ch * 0.3, py - ch * 0.34);
    g.lineTo(px, py - ch * 0.26);
    g.closePath();
    g.fillStyle = mix(col.sun, col.el, 0.6);
    g.fill();
  }
  g.fillStyle = mix(col.el, col.paper, 0.5);
  g.fillRect(0, horizon, w, h - horizon);
  return c;
}

/** Middle: the plain, the road east, pale grass and two pines. */
function mid(
  w: number,
  h: number,
  col: BackdropColours,
  seed: number,
  clear: readonly number[],
) {
  const { c, g } = canvasOf(w, h);
  const rnd = seeded(seed + 7);
  const horizon = h * HORIZON;
  const top = h * ROAD_TOP,
    bottom = h * ROAD_BOTTOM;
  const plain = g.createLinearGradient(0, horizon, 0, h);
  plain.addColorStop(0, mix(col.el, col.paper, 0.55));
  plain.addColorStop(1, mix(col.el, col.ink, 0.86));
  g.fillStyle = plain;
  g.fillRect(0, horizon, w, h - horizon);
  // Pale grass in strokes across the plain, longer nearer.
  g.lineCap = "round";
  const grass = blend(col.paper, col.sun, 0.7);
  for (let i = 0; i < 110; i++) {
    const y = horizon + (h - horizon) * (0.05 + rnd() * 0.95);
    const x = rnd() * w;
    if (y > top - 2 && y < bottom + 2) continue;
    const near = (y - horizon) / (h - horizon);
    const len = h * (0.01 + near * 0.03);
    g.strokeStyle = css(grass, 0.75);
    g.lineWidth = Math.max(1, pen(h) * (0.6 + near));
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - len * 0.3, y - len);
    g.moveTo(x, y);
    g.lineTo(x + len * 0.25, y - len * 0.9);
    g.stroke();
  }
  // The road, packed sand, edged in ink, with faint ruts.
  g.fillStyle = mix(col.paper, col.el, 0.55);
  g.fillRect(0, top, w, bottom - top);
  g.strokeStyle = mix(col.el, col.ink, 0.55);
  g.lineWidth = pen(h);
  for (const y of [top, bottom]) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(w, y);
    g.stroke();
  }
  g.strokeStyle = css(col.ink, 0.12);
  for (const k of [0.35, 0.65]) {
    g.beginPath();
    g.moveTo(0, top + (bottom - top) * k);
    g.lineTo(w, top + (bottom - top) * k);
    g.stroke();
  }
  // Two pines on the plain, clear of where the cast stands.
  const treeH = h * 0.34;
  let planted = 0;
  for (const at of [0.12, 0.88, 0.3, 0.7]) {
    if (planted === 2) break;
    if (clear.some((x) => Math.abs(x - at) < 0.13)) continue;
    const pine = GFX.tree("pine", 2 + planted, 1).pine;
    if (!pine) continue;
    const scale = treeH / pine.h;
    const x = w * (at + (rnd() - 0.5) * 0.03);
    const y = top - h * 0.01;
    // Its long morning shadow, east.
    g.fillStyle = css(col.ink, 0.16);
    g.beginPath();
    g.ellipse(x + treeH * 0.45, y, treeH * 0.5, h * 0.018, 0, 0, Math.PI * 2);
    g.fill();
    g.drawImage(
      pine.c,
      x - pine.ax * scale,
      y - pine.ay * scale,
      pine.w * scale,
      pine.h * scale,
    );
    planted++;
  }
  return c;
}

/** Near: a grass tuft and a pebble framing the shot, bottom left. */
function nearFrame(w: number, h: number, col: BackdropColours) {
  const { c, g } = canvasOf(w, h);
  const ink = mix(col.el, col.ink, 0.35);
  // Far enough in that the camera's pan (the near layer moves most) never
  // carries it out of the frame.
  const px = w * 0.13,
    py = h * 0.99,
    pr = h * 0.08;
  g.fillStyle = mix(col.el, col.paper, 0.4);
  g.strokeStyle = ink;
  g.lineWidth = pen(h) * 1.6;
  g.beginPath();
  g.ellipse(px, py, pr * 1.3, pr, 0, Math.PI, 0);
  g.closePath();
  g.fill();
  g.stroke();
  g.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const k = i / 8;
    const bx = w * 0.05 + k * w * 0.05;
    const len = h * (0.16 + Math.sin(k * Math.PI) * 0.1);
    const blade = () => {
      g.beginPath();
      g.moveTo(bx, h);
      g.quadraticCurveTo(
        bx + (k - 0.5) * w * 0.02,
        h - len * 0.6,
        bx + (k - 0.4) * w * 0.05,
        h - len,
      );
    };
    g.strokeStyle = ink;
    g.lineWidth = pen(h) * 3.4;
    blade();
    g.stroke();
    g.strokeStyle = mix(col.sun, col.el, 0.45);
    g.lineWidth = pen(h) * 1.8;
    blade();
    g.stroke();
  }
  return c;
}

/** Near: clods of dirt flung across the frame (the burst). */
function clods(w: number, h: number, col: BackdropColours, seed: number) {
  const { c, g } = canvasOf(w, h);
  const rnd = seeded(seed + 31);
  g.lineWidth = pen(h) * 1.4;
  g.strokeStyle = mix(col.el, col.ink, 0.25);
  for (let i = 0; i < 9; i++) {
    const x = w * (0.08 + rnd() * 0.84),
      y = h * (0.15 + rnd() * 0.55),
      r = h * (0.012 + rnd() * 0.03);
    g.fillStyle = mix(col.el, col.ink, 0.6 + rnd() * 0.2);
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + rnd() * 0.4;
      const rr = r * (0.7 + rnd() * 0.5);
      const fn = k ? "lineTo" : "moveTo";
      g[fn](x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath();
    g.fill();
    g.stroke();
  }
  return c;
}

/** A layer painted out of focus (a close shot's background). */
function soft(source: HTMLCanvasElement, px: number) {
  const { c, g } = canvasOf(source.width, source.height);
  g.filter = `blur(${px}px)`;
  g.drawImage(source, 0, 0);
  g.filter = "none";
  source.width = source.height = 0;
  return c;
}

/**
 * The layers a backdrop paints, for a panel of `width` × `height` canvas
 * pixels; `clear` lists where its actors stand (parts of the width), so no
 * tree pokes out of a champion's outline.
 */
export function paintLayers(
  backdrop: ComicBackdrop,
  width: number,
  height: number,
  colours: BackdropColours,
  seed: number,
  clear: readonly number[] = [],
): Partial<Record<LayerName, HTMLCanvasElement>> {
  const blur = Math.max(2, height / 90);
  switch (backdrop) {
    case "vale-wide":
      return {
        far: far(width, height, colours, seed),
        mid: mid(width, height, colours, seed, clear),
        near: nearFrame(width, height, colours),
      };
    case "vale-medium":
      return {
        far: far(width, height, colours, seed),
        mid: mid(width, height, colours, seed, clear),
      };
    case "vale-close":
      return {
        far: soft(far(width, height, colours, seed), blur),
        mid: soft(mid(width, height, colours, seed, clear), blur * 0.7),
      };
    case "burst":
      return { near: clods(width, height, colours, seed) };
    case "close":
      return {};
  }
}
