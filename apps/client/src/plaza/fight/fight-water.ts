/**
 * The pond's moving water in the fishing close-up, seen from the jetty: the
 * game's water (../../water), packed flat and small toward the far bank,
 * broad and open near your feet.
 */
import { swell } from "../../water/swell";
import { createWaterLayer } from "../../water/water-layer";
import {
  type Box,
  bothTones,
  drawLoop,
  drawRings,
  drawSliver,
  sliverAt,
  waterClock,
} from "../../water/water-marks";
import { HORIZON, LIGHT, SPARE } from "./scene-frame";
import type { Scene } from "./scene";

type G = CanvasRenderingContext2D;

const clock = (s: Scene) => waterClock(s.time, s.calm);
/** A small screen's sizes, grown with the screen. */
const grown = (s: Scene) => Math.max(1, Math.min(s.w, s.h) / 390);
/** 0 at the far bank .. 1 at your feet, for a height on the screen. */
const depthAt = (y: number, h: number) =>
  (y - h * HORIZON) / (h * (1 - HORIZON));
/** How flat a ring lies on the water at a height on the screen. */
export const flatAt = (y: number, h: number) => 0.13 + 0.17 * depthAt(y, h);

/** The bands the swell is laid in: how deep each starts and ends, a tile's
 * width in it (of a phone's 390 px of height) and how strong it stands. */
const BANDS = [
  [0.02, 0.1, 120, 0.55],
  [0.07, 0.2, 190, 0.6],
  [0.15, 0.36, 300, 0.6],
  [0.28, 0.6, 460, 0.55],
  [0.48, 1.0, 700, 0.42],
] as const;
/** The whole face of the water, band by band toward the far bank. */
function face(g: G, s: Scene) {
  const { w, h } = s,
    t = clock(s),
    hz = h * HORIZON,
    a0 = g.globalAlpha;
  BANDS.forEach(([from, to, tile, strong], i) => {
    const wide = tile * grown(s),
      y = hz + (h - hz) * from,
      tall = (h - hz) * (to - from),
      boxes: Box[] = [];
    // Each band a little on from the last, so none repeats another.
    const on = (i * 0.37 + 0.02 * Math.sin(t * 0.21 + i)) * wide;
    for (let x = -(on % wide) - SPARE; x < w + SPARE; x += wide)
      boxes.push([x, y, wide, tall]);
    g.globalAlpha = a0 * strong;
    bothTones(g, s.night, (tone) =>
      drawLoop(g, `band-${tone}`, t + i * 1.9, boxes),
    );
  });
  g.globalAlpha = a0;
}

/** Where the net on the sand starts, of the height. */
const NET_TOP = 0.8;
/** The sun gathered on the sand near your feet. */
function shore(g: G, s: Scene) {
  const { w, h } = s,
    wide = 250 * grown(s),
    boxes: Box[] = [];
  for (let x = -SPARE; x < w + SPARE; x += wide)
    boxes.push([x, h * NET_TOP, wide, h * (1 - NET_TOP) * 1.1]);
  const a0 = g.globalAlpha;
  g.globalAlpha = a0 * 0.4 * (1 - s.night);
  drawLoop(g, "net-shore", clock(s), boxes);
  g.globalAlpha = a0;
}

/** The widest screen, in pixels, whose water is painted at its own size: a
 * plain copy. On a wider one it is painted smaller and stretched. */
const WIDEST = 2000;
const STRETCHED = 1100;
export function createFightWater() {
  const layer = createWaterLayer("the fishing close-up's water", 10, 6);
  return {
    draw(g: G, s: Scene) {
      const exact = s.w * s.ratio <= WIDEST,
        // From a whole pixel, and past each edge: the scene sways a little.
        y = Math.ceil(s.h * HORIZON * s.ratio) / s.ratio;
      layer.lay(
        g,
        { x: -SPARE, y, w: s.w + SPARE * 2, h: s.h + SPARE - y },
        exact ? s.ratio : STRETCHED / s.w,
        s.time,
        `${s.low}:${s.night}`,
        (q) => {
          q.translate(SPARE, -y);
          if (!s.low && s.night < 0.9) shore(q, s);
          face(q, s);
        },
        exact,
      );
    },
    release: layer.release,
  };
}

/** The sun's few slivers on the water, or the moon's broken path. */
export function drawLightPath(g: G, s: Scene) {
  const { w, h, night } = s,
    t = clock(s),
    moon = night > 0.5,
    hz = h * HORIZON,
    q = grown(s),
    n = s.low ? (moon ? 16 : 6) : moon ? 84 : 24,
    // One goes before the other comes.
    strong = Math.abs(night - 0.5) * 2;
  for (let i = 0; i < n; i++) {
    const { u, v, up } = sliverAt(i, t),
      // More of them in the middle of the path than at its sides.
      off = u + sliverAt(i + n, t).u - 1,
      d = 0.03 + 0.66 * v ** 1.6,
      x = w * LIGHT.x + off * (moon ? 14 + d * 105 : 16 + d * 150) * q,
      y = hz + (h - hz) * d;
    drawSliver(
      g,
      moon ? "moon" : "sun",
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

/** Rings lapping out from thing `i` afloat, one after another. */
export function drawLaps(
  g: G,
  s: Scene,
  i: number,
  x: number,
  y: number,
  r: number,
) {
  const k = (((clock(s) / (4.6 + (i % 3)) + i * 0.37) % 1) + 1) % 1;
  bothTones(g, s.night, (tone) =>
    drawRings(g, tone, x, y, r * 0.85, r * 1.75, flatAt(y, s.h), k, 0.6),
  );
}
