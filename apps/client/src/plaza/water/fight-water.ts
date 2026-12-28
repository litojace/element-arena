/**
 * The pond's moving water in the fishing close-up, seen from the jetty: the
 * same swell and pieces as the Plaza's (plaza-water.ts), packed flat and
 * small toward the far bank, broad and open near your feet.
 */
import { smoothstep } from "../../animation/fade-curves";
import { SPARE } from "../fight/backdrop";
import { HORIZON, LIGHT } from "../fight/scene-frame";
import type { Scene } from "../fight/scene";
import type { WaterLook } from "./look";
import { drawRings, drawRipple, rippleAt, RIPPLE_SHAPE } from "./moves";
import { hash, swell } from "./swell";
import { createWaterLayer } from "./water-layer";
import { drawLoop, nearNet, surface, type Tone } from "./water-art";

type G = CanvasRenderingContext2D;

/** Draw by day, and over it by night as far as it is night. */
export function bothTones(g: G, night: number, draw: (tone: Tone) => void) {
  const a0 = g.globalAlpha;
  if (night < 1) {
    g.globalAlpha = a0 * (1 - night);
    draw("day");
  }
  if (night > 0) {
    g.globalAlpha = a0 * night;
    draw("night");
  }
  g.globalAlpha = a0;
}
const clock = (s: Scene) => (s.calm ? s.time * 0.25 : s.time);
/** 0 at the far bank .. 1 at your feet, for a height on the screen. */
export const depthAt = (y: number, h: number) =>
  (y - h * HORIZON) / (h * (1 - HORIZON));
/** How flat a ring lies there. */
export const flatAt = (d: number) => 0.13 + 0.17 * d;

/** a: drawn ripples, small and many far off, few and broad near you. */
function ripples(g: G, s: Scene) {
  const { w, h } = s,
    t = clock(s),
    n = s.low ? 14 : 38,
    hz = h * HORIZON,
    q = Math.max(1, Math.min(w, h) / 390),
    a0 = g.globalAlpha,
    fine = g.imageSmoothingQuality;
  g.imageSmoothingQuality = "low"; // soft pieces: the fine one shows nothing
  for (let i = 0; i < n; i++) {
    const r = rippleAt(i, t, s.calm),
      d = 0.035 + 0.9 * r.b ** 1.7,
      wide = (16 + 215 * d) * q * r.size,
      x = r.a * (w + wide) - wide / 2 + r.sx * wide * 0.7,
      y = hz + (h - hz) * d + r.sy * wide * 0.12,
      breeze = 0.5 + 0.5 * Math.sin((x / w) * 5 - d * 6 - t * 0.35),
      up =
        r.up *
        (0.42 + 0.58 * breeze) *
        smoothstep(0.02, 0.09, d) *
        (1 - smoothstep(0.75, 1, d) * 0.6);
    if (up < 0.02) continue;
    g.globalAlpha = a0 * up * 0.9;
    bothTones(g, s.night, (tone) =>
      drawRipple(
        g,
        r,
        tone,
        x,
        y,
        wide,
        wide * RIPPLE_SHAPE * (0.36 + 0.34 * d),
      ),
    );
  }
  g.imageSmoothingQuality = fine;
  g.globalAlpha = a0;
}

/** The bands the face of the water is laid in: how deep each starts and
 * ends, and a tile's width in it (of a phone's 390 px of height). */
const BANDS = [
  [0.02, 0.1, 120, 0.55],
  [0.07, 0.2, 190, 0.6],
  [0.15, 0.36, 300, 0.6],
  [0.28, 0.6, 460, 0.55],
  [0.48, 1.0, 700, 0.42],
] as const;
/** One band's strip, its top and bottom edge melting into the next. */
const strips = new Map<string, HTMLCanvasElement>();
function strip(tone: Tone): { cv: HTMLCanvasElement; w: number; h: number } {
  const from = surface(tone);
  let cv = strips.get(tone);
  if (!cv) {
    cv = document.createElement("canvas");
    cv.width = from.cv.width;
    cv.height = from.cv.height;
    const g = cv.getContext("2d")!;
    g.drawImage(from.cv, 0, 0);
    g.globalCompositeOperation = "destination-in";
    // Each frame alone: a mask as tall as the sheet, faded per frame.
    const mask = g.createLinearGradient(0, 0, 0, cv.height);
    for (let f = 0; f < from.frames; f++)
      for (const [at, a] of [
        [0, 0],
        [0.3, 1],
        [0.7, 1],
        [1, 0],
      ])
        mask.addColorStop((f + at) / from.frames, `rgba(0,0,0,${a})`);
    g.fillStyle = mask;
    g.fillRect(0, 0, cv.width, cv.height);
    strips.set(tone, cv);
  }
  return { cv, w: from.w, h: from.h };
}
/** b: the whole face of the water, band by band toward the far bank. */
function face(g: G, s: Scene) {
  const { w, h } = s,
    t = clock(s),
    hz = h * HORIZON,
    q = Math.max(1, Math.min(w, h) / 390),
    a0 = g.globalAlpha;
  BANDS.forEach(([from, to, tile, much], i) => {
    const wide = tile * q,
      y = hz + (h - hz) * from,
      tall = (h - hz) * (to - from),
      // Each band a little on from the last, so none repeats another.
      x0 =
        -(((i * 0.37 + 0.02 * Math.sin(t * 0.21 + i)) * wide) % wide) - SPARE,
      boxes: [number, number, number, number][] = [];
    for (let x = x0; x < w + SPARE; x += wide) boxes.push([x, y, wide, tall]);
    g.globalAlpha = a0 * much;
    bothTones(g, s.night, (tone) => {
      const from = surface(tone);
      drawLoop(g, { ...from, ...strip(tone) }, t + i * 1.9, boxes);
    });
  });
  g.globalAlpha = a0;
}

/** Where the net on the sand starts, of the height. */
const NET_TOP = 0.8;
const hasNet = (s: Scene) => !s.low && s.night <= 0.9;
/** The sun gathered on the sand near your feet, in both corners. */
function bottom(g: G, s: Scene) {
  const { w, h } = s,
    n = nearNet(),
    q = Math.max(1, Math.min(w, h) / 390),
    a0 = g.globalAlpha,
    wide = 250 * q,
    boxes: [number, number, number, number][] = [];
  for (let x = -SPARE; x < w + SPARE; x += wide)
    boxes.push([x, h * NET_TOP, wide, h * 0.22]);
  g.globalAlpha = a0 * 0.4 * (1 - s.night);
  drawLoop(g, n, clock(s), boxes);
  g.globalAlpha = a0;
}

/** The layers' widest, in pixels: water is soft, a desktop needs no more. */
const WIDEST = 1100;
/** The widest screen, in pixels, whose water is painted at its own size. */
const WIDEST_EXACT = 2000;
export function createFightWater() {
  const net = createWaterLayer("the light on the close-up's sand", 12),
    skin = createWaterLayer("the fishing close-up's water", 10, 6);
  /** Lay what `draw` paints from `y` down, at `fine` pixels a unit. */
  const lay = (
    layer: typeof net,
    g: G,
    s: Scene,
    y: number,
    fine: number,
    draw: (q: G) => void,
    exact = false,
  ) =>
    layer.lay(
      g,
      // Past each edge, as the backdrop: the scene sways a little.
      { x: -SPARE, y, w: s.w + SPARE * 2, h: s.h + SPARE - y },
      exact ? fine : Math.min(fine, s.ratio, WIDEST / s.w),
      s.time,
      `${s.low}:${s.night}`,
      (q) => {
        q.translate(SPARE, -y);
        draw(q);
      },
      exact,
    );
  return {
    draw(g: G, s: Scene, look: WaterLook) {
      if (hasNet(s)) lay(net, g, s, s.h * NET_TOP, 1, (q) => bottom(q, s));
      if (look === "a") ripples(g, s);
      else {
        // One to one with the screen's pixels where it has few enough.
        const exact = s.w * s.ratio <= WIDEST_EXACT,
          y = Math.ceil(s.h * HORIZON * s.ratio) / s.ratio;
        lay(skin, g, s, y, exact ? s.ratio : 1.1, (q) => face(q, s), exact);
      }
    },
    release() {
      net.release();
      skin.release();
    },
  };
}

/** The sun's few slivers on the water, or the moon's broken path. */
export function lightPath(
  s: Scene,
  draw: (x: number, y: number, wide: number, tall: number, a: number) => void,
) {
  const { w, h, night } = s,
    t = clock(s),
    moon = night > 0.5,
    strong = Math.abs(night - 0.5) * 2,
    hz = h * HORIZON,
    q = Math.max(1, Math.min(w, h) / 390),
    n = s.low ? (moon ? 16 : 6) : moon ? 84 : 24;
  for (let i = 0; i < n; i++) {
    const p = t / (1.5 + hash(i, 40) * 1.4) + hash(i, 41),
      life = Math.floor(p),
      k = p - life,
      d = 0.03 + 0.66 * hash(i, life + 60) ** 1.6,
      u = hash(i + 70, life) + hash(i + 71, life) - 1,
      x = w * LIGHT.x + u * (moon ? 14 + d * 105 : 16 + d * 150) * q,
      y = hz + (h - hz) * d,
      up = Math.sin(Math.PI * k) ** 2;
    draw(
      x,
      y,
      (3 + d * 22) * q * (0.7 + 0.3 * up),
      (1.2 + d * 3.4) * q * (moon ? 1.35 : 1),
      up *
        strong *
        ((moon ? 1.15 : 0.95) - d * 0.5) *
        (0.65 + 0.35 * swell(x, y, t)),
    );
  }
}

/** Rings lapping out from something afloat, one after another. */
export function lap(
  g: G,
  s: Scene,
  i: number,
  x: number,
  y: number,
  r: number,
  strong = 0.6,
) {
  const d = depthAt(y, s.h),
    k = (((clock(s) / (4.6 + (i % 3)) + i * 0.37) % 1) + 1) % 1;
  bothTones(g, s.night, (tone) =>
    drawRings(g, tone, x, y, r * 0.85, r * 1.75, flatAt(d), k, strong),
  );
}
