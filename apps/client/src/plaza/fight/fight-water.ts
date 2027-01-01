/**
 * The pond's moving water in the fishing close-up, seen from the jetty: the
 * game's water (../../water), packed flat and small toward the far bank,
 * broad and open near your feet.
 */
import { swell } from "../../water/swell";
import { type Rows, createWaterLayer } from "../../water/water-layer";
import {
  type Box,
  bothTones,
  drawLoop,
  drawRings,
  drawSliver,
  sliverAt,
  waterClock,
} from "../../water/water-marks";
import {
  HORIZON,
  LIGHT,
  SPARE,
  WATER_FROM,
  nearScale,
  waterRow,
} from "./scene-frame";
import { LILIES } from "./backdrop";
import { PIECES } from "./pieces";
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
  [WATER_FROM, 0.1, 120, 0.55],
  [0.07, 0.2, 190, 0.6],
  [0.15, 0.36, 300, 0.6],
  [0.28, 0.6, 460, 0.55],
  [0.48, 1.0, 700, 0.42],
] as const;
/** The whole face of the water, band by band toward the far bank. */
function face(g: G, s: Scene, rows: Rows) {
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
      drawLoop(g, `band-${tone}`, t + i * 1.9, boxes, rows),
    );
  });
  g.globalAlpha = a0;
}

/** Where the net on the sand starts, of the height. */
const NET_TOP = 0.8;
/** The sun gathered on the sand near your feet. */
function shore(g: G, s: Scene, rows: Rows) {
  const { w, h } = s,
    wide = 250 * grown(s),
    boxes: Box[] = [];
  for (let x = -SPARE; x < w + SPARE; x += wide)
    boxes.push([x, h * NET_TOP, wide, h * (1 - NET_TOP) * 1.1]);
  const a0 = g.globalAlpha;
  g.globalAlpha = a0 * 0.4 * (1 - s.night);
  drawLoop(g, "net-shore", clock(s), boxes, rows);
  g.globalAlpha = a0;
}

/** Rings lapping out from the near lilies, one after another. */
function laps(g: G, s: Scene) {
  const k = clock(s);
  LILIES.forEach(([lx, ly, size, id], i) => {
    if (size < 0.6) return;
    const r = PIECES[id].w * 0.5 * size * nearScale(s.w, s.h),
      y = ly * s.h + r * 0.04,
      out = (((k / (4.6 + (i % 3)) + i * 0.37) % 1) + 1) % 1;
    bothTones(g, s.night, (tone) =>
      drawRings(
        g,
        tone,
        lx * s.w,
        y,
        r * 0.85,
        r * 1.75,
        flatAt(y, s.h),
        out,
        0.6,
      ),
    );
  });
}

/** What lies in the still water: the backdrop's part of the layer. */
export interface StillWater {
  /** The mirrored water, from the still picture's pixel row `top` down. */
  water(q: G, s: Scene, top: number): void;
  /** The lily pads. */
  lilies(g: G, s: Scene): void;
  /** What stands in the water at your feet. */
  near(g: G, s: Scene): void;
}

/**
 * The water as one opaque picture: the still water with the swell on it, the
 * lilies and their rings, and over them the jetty and the stones. So laying
 * it is a plain copy.
 */
export function createFightWater(still: StillWater) {
  const layer = createWaterLayer({
    what: "the fishing close-up's water",
    stripes: 6,
  });
  /** Its pixels are the screen's and the still picture's, from the row
   * where the swell starts, and it reaches as far past each edge. */
  function place(s: Scene) {
    const { w, h, ratio } = s,
      top = waterRow(s),
      y = top / ratio - SPARE;
    return {
      top,
      box: {
        x: -SPARE,
        y,
        w: w + SPARE * 2,
        h: h + SPARE - y,
        scale: ratio,
        rate: s.low ? 5 : 10,
      },
    };
  }
  const paint = (s: Scene, top: number, y: number) => (q: G, part: Rows) => {
    const rows = { top: part.top + y, end: part.end + y };
    still.water(q, s, top);
    q.translate(SPARE, -y);
    if (!s.low && s.night < 0.9) shore(q, s, rows);
    face(q, s, rows);
    if (!s.low) laps(q, s);
    still.lilies(q, s);
    still.near(q, s);
  };
  return {
    /** Have it painted ahead of a fight. */
    prepare(s: Scene) {
      const { top, box } = place(s);
      layer.ready(box, s.time, paint(s, top, box.y));
    },
    draw(g: G, s: Scene) {
      const { top, box } = place(s);
      layer.lay(g, box, s.time, paint(s, top, box.y));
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
