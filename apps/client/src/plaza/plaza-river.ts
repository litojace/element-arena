/**
 * The river along the Plaza's north edge, every frame: its water under the
 * meadow's hole for it (plaza-surround-art.ts paints the banks and the
 * bridges over it), a moored boat bobbing, ducks going downstream, and the
 * far bank's lamps on it at night. The water is the game's (../water): one
 * stretch of swell melting from picture to picture, laid end to end and
 * carried slowly east by the current.
 */
import { GFX as GFX0 } from "../hub-art/gfx";
import { PLAZA } from "../../../../packages/shared/src/plaza";
import { createMeltingLayer } from "../water/melting-layer";
import { LOOP, SHEETS } from "../water/sheets";
import {
  type Box,
  drawLoop,
  drawRings,
  drawSliver,
  drawWake,
  sliverAt,
  waterClock,
} from "../water/water-marks";
import type { Rows } from "../water/water-layer";
import { FLAT, type WaterFrame } from "./plaza-water";
import { PLAZA_MARGIN, RIVER, RIVER_LAMPS } from "./plaza-surround";

// The hub art is ported, untyped drawing code.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const GFX: any = GFX0;
type G = CanvasRenderingContext2D;
const W = PLAZA.width,
  M = PLAZA_MARGIN,
  TOP = RIVER.y0 + 12,
  TALL = RIVER.y1 - TOP;

const DUCKS = [
  { kind: "drake", y: -60, speed: 14, off: 0 },
  { kind: "hen", y: -48, speed: 14, off: 26 },
  { kind: "hen", y: -100, speed: 9, off: 1400 },
];
const BOAT = { x: 300, y: -40 };

const FACE = SHEETS["face-day"];
/** The swell's two sets of tiles, px wide: a fine one at the pond's own
 * size, and a broad one under it, so the river never repeats at a glance. */
const FINE = 220,
  BROAD = 330;
/** One stretch of water, px: both sets close on it. */
const STRETCH = 660;
/** Each stretch lies this far over the next, so no seam shows between. */
const LAP = 2;
/** The water's pixels for one of the world's: a fine tile at its own size
 * (fewer on Low). */
const SCALE = { full: FACE.w / FINE, low: 1 } as const;
/** How strong each set stands. */
const STRONG = { fine: 0.5, broad: 0.4 } as const;
/** How fast the current carries the swell east (px a second). */
const CURRENT = 9;
/** One sliver of the sun for each so many px of river. */
const SUN_EVERY = 95;
/** How far the far wall's shadow reaches on the water, px. */
const SHADE = 30;
/** Slivers of light under each lamp. */
const LAMP_SLIVERS = 26;

/** Tiles `wide` px across that cover a stretch and its lap, each a whole
 * number of the water's pixels tall: half of one shows as a seam. */
function tiles(wide: number, scale: number): Box[] {
  const tall = Math.round(((wide * FACE.h) / FACE.w) * scale) / scale,
    out: Box[] = [];
  for (let x = 0; x < STRETCH + LAP; x += wide)
    for (let y = 0; y < TALL; y += tall) out.push([x, y, wide, tall]);
  return out;
}
const both = (scale: number) => ({
  scale,
  fine: tiles(FINE, scale),
  broad: tiles(BROAD, scale),
});
const SWELL = { full: both(SCALE.full), low: both(SCALE.low) } as const;

/** The still water, deeper by the far wall and in its shadow. */
function still(q: G, night: number) {
  const wide = STRETCH + LAP,
    depth = q.createLinearGradient(0, 0, 0, TALL);
  depth.addColorStop(0, "#2f7f9e");
  depth.addColorStop(0.5, "#4aa7c4");
  depth.addColorStop(1, "#6cc3d6");
  q.fillStyle = depth;
  q.fillRect(0, 0, wide, TALL);
  const shade = q.createLinearGradient(0, 0, 0, SHADE);
  shade.addColorStop(0, `rgba(10,30,40,${0.3 - night * 0.1})`);
  shade.addColorStop(0.5, `rgba(10,30,40,${0.22 - night * 0.08})`);
  shade.addColorStop(1, "rgba(10,30,40,0)");
  q.fillStyle = shade;
  q.fillRect(0, 0, wide, SHADE);
}

/** The rowing boat moored by the near bank, bobbing on its rope. */
function drawBoat(g: G, t: number) {
  const bob = Math.sin(t * 1.3) * 1.6;
  g.save();
  g.translate(BOAT.x, BOAT.y + bob);
  g.rotate(Math.sin(t * 1.1 + 1) * 0.03);
  g.fillStyle = "rgba(10,30,40,.25)";
  g.beginPath();
  g.ellipse(0, 4, 50, 8, 0, 0, 7);
  g.fill();
  g.fillStyle = "#f4f1ea";
  g.beginPath();
  g.moveTo(-48, -10);
  g.quadraticCurveTo(-42, 4, -30, 4);
  g.lineTo(32, 4);
  g.quadraticCurveTo(46, 2, 50, -12);
  g.closePath();
  g.fill();
  g.fillStyle = "#d94a3a";
  g.fillRect(-40, -6, 80, 3);
  g.fillStyle = "#9a6a3a";
  g.beginPath();
  g.ellipse(0, -11, 44, 5, 0, 0, 7);
  g.fill();
  g.fillStyle = "#b07a44";
  g.fillRect(-5, -15, 10, 8);
  g.restore();
  g.strokeStyle = "#c9a46a";
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(BOAT.x - 44, BOAT.y + bob - 8);
  g.quadraticCurveTo(BOAT.x - 60, BOAT.y + 10, BOAT.x - 70, RIVER.y1 + 2);
  g.stroke();
}

/** The part of the world in view, px across. */
interface Across {
  x0: number;
  x1: number;
}

export function createPlazaRiver() {
  const layer = createMeltingLayer({
    what: "the Plaza river's water",
    stripes: 6,
    seconds: LOOP / FACE.frames,
  });

  function water(g: G, f: WaterFrame, { x0, x1 }: Across) {
    const t = waterClock(f.time, f.calm),
      { scale, fine, broad } = SWELL[f.low ? "low" : "full"],
      paint = (q: G, moment: number, rows: Rows) => {
        still(q, f.night);
        q.globalAlpha = STRONG.broad;
        drawLoop(q, "face-day", moment + LOOP * 0.4, broad, rows);
        q.globalAlpha = STRONG.fine;
        q.imageSmoothingEnabled = f.low;
        drawLoop(q, "face-day", moment, fine, rows);
      };
    g.save();
    g.beginPath();
    g.rect(x0, TOP, x1 - x0, TALL);
    g.clip();
    const from = (t * CURRENT) % STRETCH;
    for (
      let x = Math.floor((x0 - from) / STRETCH) * STRETCH + from;
      x < x1;
      x += STRETCH
    )
      layer.lay(
        g,
        {
          x,
          y: TOP,
          w: STRETCH + LAP,
          h: TALL,
          scale,
        },
        t,
        paint,
      );
    g.restore();
  }

  /** A few slivers of the sun, by day. */
  function sun(g: G, f: WaterFrame, { x0, x1 }: Across) {
    const day = 1 - f.night * 2;
    if (f.low || day <= 0) return;
    const t = waterClock(f.time, f.calm);
    for (let i = Math.floor(x0 / SUN_EVERY); i * SUN_EVERY < x1; i++) {
      const { u, v, up } = sliverAt(i + 1000, t),
        x = (i + u) * SUN_EVERY,
        y = TOP + 24 + v * (TALL - 34);
      drawSliver(g, "sun", x, y, 6 + u * 5, 3.2, up * day * 0.8);
    }
  }

  return {
    /** The river, under the meadow's hole (call before the meadow). */
    draw(g: G, f: WaterFrame, view: Across) {
      const seen = {
        x0: Math.max(-M, view.x0 - 4),
        x1: Math.min(W + M, view.x1 + 4),
      };
      const inView = (x: number, reach: number) =>
        x > seen.x0 - reach && x < seen.x1 + reach;
      water(g, f, seen);
      sun(g, f, seen);
      if (inView(BOAT.x, 110)) {
        // The water it rocks spreads from its hull.
        const k = (waterClock(f.time, f.calm) / 4.6) % 1;
        drawRings(g, "day", BOAT.x, BOAT.y + 4, 44, 96, 0.2, k, 0.7);
        drawBoat(g, f.time);
      }
      // Ducks paddling downstream (the whole river's length, round again).
      if (f.low) return;
      const span = W + 2 * M + 200;
      for (const d of DUCKS) {
        const x = -M - 100 + ((f.time * d.speed + d.off) % span);
        if (!inView(x, 110)) continue;
        drawWake(g, "day", x + 14, d.y, 0, 92, FLAT * 1.5, 0.85);
        GFX.duck(
          g,
          d.kind,
          "swim",
          f.time + d.off,
          x,
          d.y,
          1.15,
          1,
          true,
          false,
        );
      }
    },
    /** By night, in the "lighter" pass: each lamp of the far bank as a path
     * of light on the water, broken by the swell, wider toward you. */
    lights(g: G, f: WaterFrame, view: Across) {
      if (f.low || f.night < 0.2) return;
      const t = waterClock(f.time, f.calm);
      RIVER_LAMPS.forEach((l, n) => {
        if (l.x < view.x0 - 60 || l.x > view.x1 + 60) return;
        for (let i = 0; i < LAMP_SLIVERS; i++) {
          const { u, v, up } = sliverAt(i + n * LAMP_SLIVERS, t),
            x = l.x + (u - 0.5) * (14 + v * 34),
            y = TOP + 8 + v * 98;
          drawSliver(
            g,
            "lamp",
            x,
            y,
            8 + v * 9,
            3 + v * 1.6,
            up * f.night * (0.72 - v * 0.42),
          );
        }
      });
    },
    /** The Plaza is closed: let its canvases go. */
    release: layer.release,
  };
}
