/**
 * A panel's backdrop in three layers at three depths, painted once when
 * the comic opens (CLAUDE.md: pictures, never drawn again in a frame).
 * Stonewool Vale as 03-chapter-1.md draws it ("sand and red rock, pale
 * grass, pines, amber crystals in the cliffs"), in the Coliseum world's
 * own colours and pieces (world-art/coliseum.ts, coliseum-parts.ts: its
 * amber crystals, tufts, pebbles and columns, drawn at the panel's scale):
 *
 * - far: a morning sky with clouds and the sun low behind you, a hazy
 *   range far off, red-rock cliffs lit from the west with amber seams,
 *   and the Coliseum small on the horizon with its gates shut;
 * - middle: rolling hills, the road east between pale grass, two of the
 *   Plaza's pines (hub-art/gfx.ts), a fallen column and amber crystals,
 *   all with long shadows east, where the cast stands;
 * - near: what frames the shot in front of the cast (a tuft with
 *   flowers and a pebble; clods of dirt in the air when the ground bursts).
 *
 * The camera moves the layers by their depth (story.css): far least, near
 * most. A close shot paints far and middle softened, out of focus.
 */
import { GFX } from "../../hub-art/gfx";
import { rng } from "../../world-art/kit";
import {
  crystals,
  fallenColumn,
  pebble,
  tuft,
} from "../../world-art/coliseum-parts";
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

/**
 * The Vale's own colours: the Coliseum world's sand, stone and dry grass
 * (world-art/coliseum.ts, coliseum-parts.ts), its red rock, and a morning
 * sky. Art, not interface: the colour rules for buttons and words don't
 * apply to a painting (docs/ui-themes.md), as they don't to the courts.
 */
const VALE = {
  skyTop: [150, 196, 218] as Rgb,
  skyMid: [236, 222, 196] as Rgb,
  skyLow: [246, 200, 138] as Rgb,
  sun: [255, 226, 150] as Rgb,
  cloud: [252, 245, 230] as Rgb,
  cloudShade: [226, 206, 182] as Rgb,
  haze: [188, 168, 178] as Rgb,
  hazeLight: [214, 196, 196] as Rgb,
  rockLit: [204, 140, 92] as Rgb,
  rockShade: [150, 92, 62] as Rgb,
  stone: [198, 167, 124] as Rgb,
  stoneDark: [122, 102, 80] as Rgb,
  hillFar: [196, 170, 112] as Rgb,
  hillNear: [172, 150, 92] as Rgb,
  sand: [212, 176, 124] as Rgb,
  sandDark: [160, 126, 84] as Rgb,
  road: [226, 197, 148] as Rgb,
  grass: [214, 196, 132] as Rgb,
  flower: [
    [244, 156, 170],
    [255, 244, 228],
    [255, 214, 91],
  ] as Rgb[],
};

/** Draw with a coliseum-parts piece at `scale` (it draws at the court's size). */
function scaled(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  draw: () => void,
) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  draw();
  g.restore();
}

/**
 * A soft, puffy cloud of overlapping balls, shaded underneath: its outline
 * is stroked first and the balls filled over it, so only the outer edge
 * shows.
 */
function cloud(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  ink: Rgb,
) {
  const balls: [number, number, number][] = [
    [-0.32, 0.06, 0.2],
    [-0.1, -0.06, 0.28],
    [0.16, -0.01, 0.24],
    [0.36, 0.08, 0.16],
  ];
  const path = (grow = 0) => {
    g.beginPath();
    for (const [bx, by, r] of balls) {
      g.moveTo(x + bx * w + r * w + grow, y + by * w);
      g.arc(x + bx * w, y + by * w, r * w + grow, 0, Math.PI * 2);
    }
  };
  const line = Math.max(1, w / 110);
  path(line / 2);
  g.fillStyle = css(ink, 0.2);
  g.fill();
  path();
  g.fillStyle = css(VALE.cloudShade);
  g.fill();
  g.save();
  path();
  g.clip();
  g.fillStyle = css(VALE.cloud);
  for (const [bx, by, r] of balls) {
    g.beginPath();
    g.arc(
      x + bx * w - r * w * 0.12,
      y + by * w - r * w * 0.25,
      r * w * 0.9,
      0,
      Math.PI * 2,
    );
    g.fill();
  }
  g.restore();
}

/** Far: the morning sky, clouds, the hazy range, red cliffs, the Coliseum. */
function far(w: number, h: number, col: BackdropColours, seed: number) {
  const { c, g } = canvasOf(w, h);
  const rnd = seeded(seed);
  const horizon = h * HORIZON;
  const sky = g.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, css(VALE.skyTop));
  sky.addColorStop(0.55, css(VALE.skyMid));
  sky.addColorStop(1, css(VALE.skyLow));
  g.fillStyle = sky;
  g.fillRect(0, 0, w, horizon + 2);
  // The sun, low in the west behind you: a warm glow, no hard disc.
  const sun = g.createRadialGradient(
    w * 0.04,
    horizon * 0.86,
    0,
    w * 0.04,
    horizon * 0.86,
    h * 0.9,
  );
  sun.addColorStop(0, css(VALE.sun, 0.75));
  sun.addColorStop(0.35, css(VALE.sun, 0.3));
  sun.addColorStop(1, css(VALE.sun, 0));
  g.fillStyle = sun;
  g.fillRect(0, 0, w, horizon + 2);
  // Clouds, drifting high.
  for (let i = 0; i < 4; i++) {
    const cw = h * (0.16 + rnd() * 0.1);
    cloud(
      g,
      w * (0.12 + i * 0.26 + rnd() * 0.08),
      h * (0.1 + rnd() * 0.2),
      cw,
      col.ink,
    );
  }
  g.lineJoin = "round";
  // A hazy range far off, cool with distance.
  g.beginPath();
  g.moveTo(0, horizon);
  for (let x = 0; x <= w; x += w / 24) {
    const y =
      horizon -
      h *
        (0.1 +
          0.05 * Math.sin(x / (w * 0.09) + seed) +
          0.03 * Math.sin(x / (w * 0.031)));
    g.lineTo(x, y);
  }
  g.lineTo(w, horizon);
  g.closePath();
  const haze = g.createLinearGradient(0, horizon - h * 0.2, 0, horizon);
  haze.addColorStop(0, css(VALE.hazeLight));
  haze.addColorStop(1, css(VALE.haze));
  g.fillStyle = haze;
  g.fill();
  const edge = css(blend(VALE.rockShade, col.ink, 0.55));
  g.lineWidth = pen(h);
  // Red-rock cliffs either side: a lit west face, a shaded east face,
  // strata, and amber crystals in their seams.
  const cliff = (x0: number, x1: number, top: number) => {
    const d = x1 - x0;
    const outline = [
      [x0, horizon],
      [x0 + d * 0.08, top + h * 0.03],
      [x0 + d * 0.2, top],
      [x0 + d * 0.72, top + h * 0.01],
      [x0 + d * 0.86, top + h * 0.06],
      [x1, horizon],
    ];
    const trace = () => {
      g.beginPath();
      outline.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
    };
    trace();
    g.fillStyle = css(VALE.rockLit);
    g.fill();
    g.save();
    trace();
    g.clip();
    // The east face, in shade.
    g.fillStyle = css(VALE.rockShade);
    g.beginPath();
    g.moveTo(x0 + d * 0.62, top - h);
    g.lineTo(x1 + d, top - h);
    g.lineTo(x1 + d, horizon);
    g.lineTo(x0 + d * 0.5, horizon);
    g.closePath();
    g.fill();
    // Strata.
    g.strokeStyle = css(VALE.rockShade, 0.55);
    g.lineWidth = pen(h) * 0.8;
    for (let k = 1; k < 4; k++) {
      const y = top + ((horizon - top) * k) / 4;
      g.beginPath();
      g.moveTo(x0, y + h * 0.005);
      g.lineTo(x1, y - h * 0.006);
      g.stroke();
    }
    g.restore();
    trace();
    g.strokeStyle = edge;
    g.lineWidth = pen(h);
    g.stroke();
    const r = rng(seed * 31 + Math.round(x0));
    // Amber crystals growing out of the cliff's flat top (their mound
    // stands on rock, not on the sheer face, where it read as stuck on).
    // The top runs from 0.2 to 0.72 of the cliff's width, falling 0.01 h.
    for (let i = 0; i < 2; i++) {
      const k = 0.3 + i * 0.25 + rnd() * 0.06;
      const x = x0 + d * k;
      const y = top + h * 0.01 * ((k - 0.2) / 0.52) + h * 0.004;
      scaled(g, x, y, h / 900, () => crystals(g, r, 0, 0, 40));
    }
  };
  cliff(-w * 0.02, w * 0.3, horizon - h * 0.2);
  cliff(w * 0.68, w * 1.02, horizon - h * 0.24);
  coliseum(g, w * 0.52, horizon, h, edge);
  g.fillStyle = css(VALE.hillFar);
  g.fillRect(0, horizon, w, h - horizon);
  return c;
}

/** The Coliseum, small on the horizon at `cx`, its gates shut. */
function coliseum(
  g: CanvasRenderingContext2D,
  cx: number,
  horizon: number,
  h: number,
  edge: string,
) {
  const cw = h * 0.5,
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
  const stone = g.createLinearGradient(cx - cw / 2, 0, cx + cw / 2, 0);
  stone.addColorStop(0, css(blend(VALE.stone, VALE.sun, 0.8)));
  stone.addColorStop(1, css(blend(VALE.stone, VALE.stoneDark, 0.7)));
  g.fillStyle = stone;
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = pen(h);
  g.stroke();
  g.save();
  drum();
  g.clip();
  g.fillStyle = css(VALE.stoneDark);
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
  const arches = 9;
  for (const [row, k] of [
    [0.32, 0.55],
    [0.62, 0.7],
  ] as const)
    for (let i = 0; i < arches; i++) {
      const ax = cx - cw / 2 + (cw / arches) * (i + 0.5);
      if (row > 0.5 && Math.abs(i - (arches - 1) / 2) < 1) continue;
      const curve = rise * (1 - ((ax - cx) / (cw / 2)) ** 2);
      const ay = top + rise + ch * row - curve * 0.6;
      const aw = (cw / arches) * 0.46,
        ah = ch * 0.2;
      g.fillStyle = css(blend(VALE.stoneDark, [40, 26, 14], k));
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
  g.fillStyle = css(blend(VALE.stoneDark, [60, 36, 20], 0.5));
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
  // Pennants on the rim, blue and gold as the Coliseum's banners.
  const banners: Rgb[] = [
    [78, 95, 136],
    [255, 214, 91],
    [78, 95, 136],
  ];
  [cx - cw * 0.32, cx, cx + cw * 0.32].forEach((px, i) => {
    const py = top + rise - rise * (1 - ((px - cx) / (cw / 2)) ** 2);
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(px, py - ch * 0.42);
    g.stroke();
    g.beginPath();
    g.moveTo(px, py - ch * 0.42);
    g.lineTo(px + ch * 0.3, py - ch * 0.34);
    g.lineTo(px, py - ch * 0.26);
    g.closePath();
    g.fillStyle = css(banners[i]);
    g.fill();
  });
}

/**
 * Middle: rolling hills, the road east between pale grass, two pines, a
 * fallen column and amber crystals, each with its long shadow east, all
 * clear of where the cast stands (`clear`, parts of the width).
 */
function mid(
  w: number,
  h: number,
  col: BackdropColours,
  seed: number,
  clear: readonly number[],
) {
  const { c, g } = canvasOf(w, h);
  const rnd = seeded(seed + 7);
  const r = rng(seed * 97 + 13);
  const horizon = h * HORIZON;
  const top = h * ROAD_TOP,
    bottom = h * ROAD_BOTTOM;
  const free = (at: number, room = 0.13) =>
    !clear.some((x) => Math.abs(x - at) < room);
  // Two bands of rolling hills down to the plain.
  const hills = (base: number, amp: number, colour: Rgb, phase: number) => {
    const crest = (x: number) =>
      base +
      Math.sin(x / (w * 0.17) + phase) * amp +
      Math.sin(x / (w * 0.06) + phase * 2) * amp * 0.35;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += w / 40) g.lineTo(x, crest(x));
    g.lineTo(w, crest(w));
    g.lineTo(w, h);
    g.closePath();
    g.fillStyle = css(colour);
    g.fill();
    // Only the crest is inked, not the band's sides.
    g.beginPath();
    for (let x = 0; x <= w; x += w / 40)
      x ? g.lineTo(x, crest(x)) : g.moveTo(x, crest(x));
    g.lineTo(w, crest(w));
    g.strokeStyle = css(blend(colour, col.ink, 0.6));
    g.lineWidth = pen(h);
    g.stroke();
  };
  hills(horizon + h * 0.03, h * 0.025, VALE.hillFar, seed);
  hills(horizon + h * 0.09, h * 0.02, VALE.hillNear, seed + 2);
  // The plain up to the road, sand darker nearer.
  const plain = g.createLinearGradient(0, horizon + h * 0.12, 0, h);
  plain.addColorStop(0, css(VALE.sand));
  plain.addColorStop(1, css(VALE.sandDark));
  g.fillStyle = plain;
  g.fillRect(0, horizon + h * 0.13, w, h - horizon - h * 0.13);
  // Pale grass in strokes, longer nearer; never on the road.
  g.lineCap = "round";
  for (let i = 0; i < 140; i++) {
    const y = horizon + (h - horizon) * (0.08 + rnd() * 0.92);
    const x = rnd() * w;
    if (y > top - 2 && y < bottom + 2) continue;
    const near = (y - horizon) / (h - horizon);
    const len = h * (0.012 + near * 0.032);
    g.strokeStyle = css(VALE.grass, 0.8);
    g.lineWidth = Math.max(1, pen(h) * (0.6 + near));
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x - len * 0.3, y - len);
    g.moveTo(x, y);
    g.lineTo(x + len * 0.25, y - len * 0.9);
    g.stroke();
  }
  // The road, packed sand, edged, with faint ruts.
  g.fillStyle = css(VALE.road);
  g.fillRect(0, top, w, bottom - top);
  g.strokeStyle = css(blend(VALE.sandDark, col.ink, 0.6));
  g.lineWidth = pen(h);
  for (const y of [top, bottom]) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(w, y);
    g.stroke();
  }
  g.strokeStyle = css(col.ink, 0.1);
  for (const k of [0.35, 0.65]) {
    g.beginPath();
    g.moveTo(0, top + (bottom - top) * k);
    g.lineTo(w, top + (bottom - top) * k);
    g.stroke();
  }
  const shadow = (x: number, y: number, length: number) => {
    g.fillStyle = css(col.ink, 0.16);
    g.beginPath();
    g.ellipse(x + length * 0.45, y, length * 0.5, h * 0.016, 0, 0, Math.PI * 2);
    g.fill();
  };
  // A fallen column on the plain, and an amber crystal cluster.
  if (free(0.46, 0.16)) {
    const x = w * 0.46,
      y = horizon + h * 0.16;
    shadow(x, y, h * 0.12);
    scaled(g, x, y, h / 520, () => fallenColumn(g, r, -40, 0, 80, 9, 0.1));
  }
  for (const at of [0.22, 0.8]) {
    if (!free(at, 0.1)) continue;
    const x = w * (at + (rnd() - 0.5) * 0.04),
      y = horizon + h * 0.15;
    shadow(x, y, h * 0.1);
    scaled(g, x, y, h / 700, () => crystals(g, r, 0, 0, 40));
    break;
  }
  // Two pines on the plain.
  const treeH = h * 0.34;
  let planted = 0;
  for (const at of [0.12, 0.88, 0.32, 0.66]) {
    if (planted === 2) break;
    if (!free(at)) continue;
    const pine = GFX.tree("pine", 2 + planted, 1).pine;
    if (!pine) continue;
    const scale = treeH / pine.h;
    const x = w * (at + (rnd() - 0.5) * 0.03);
    const y = top - h * 0.01;
    shadow(x, y, treeH);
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

/** Near: a tuft with a few flowers and a pebble, framing the shot bottom left. */
function nearFrame(w: number, h: number, col: BackdropColours, seed: number) {
  const { c, g } = canvasOf(w, h);
  const r = rng(seed * 53 + 5);
  // Far enough in that the camera's pan (the near layer moves most) never
  // carries it out of the frame.
  const x = w * 0.1,
    y = h * 0.995;
  scaled(g, x + h * 0.12, y - h * 0.02, h / 70, () => pebble(g, r, 0, 0, 3));
  for (let i = 0; i < 3; i++)
    scaled(g, x + h * (i * 0.05 - 0.04), y, h / 46, () => tuft(g, r, 0, 0, 9));
  // Flowers on long stems among the blades.
  for (let i = 0; i < 4; i++) {
    const fx = x + h * (-0.05 + i * 0.045),
      fy = y - h * (0.16 + (i % 2) * 0.06);
    g.strokeStyle = css(VALE.hillNear);
    g.lineWidth = pen(h) * 1.4;
    g.beginPath();
    g.moveTo(fx, y);
    g.quadraticCurveTo(fx + h * 0.01, (y + fy) / 2, fx, fy);
    g.stroke();
    const petal = h * 0.014;
    g.fillStyle = css(VALE.flower[i % VALE.flower.length]);
    g.strokeStyle = css(col.ink, 0.45);
    g.lineWidth = pen(h) * 0.8;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      g.beginPath();
      g.arc(
        fx + Math.cos(a) * petal,
        fy + Math.sin(a) * petal,
        petal * 0.75,
        0,
        Math.PI * 2,
      );
      g.fill();
      g.stroke();
    }
    g.fillStyle = css(VALE.flower[2]);
    g.beginPath();
    g.arc(fx, fy, petal * 0.55, 0, Math.PI * 2);
    g.fill();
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
        near: nearFrame(width, height, colours, seed),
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
