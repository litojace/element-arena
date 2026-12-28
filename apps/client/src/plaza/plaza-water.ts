/**
 * The pond's moving water on the Plaza, seen from above: the light on its
 * bottom, its swell, the rings of what stands in it or stirs it, and the
 * sun's or the moon's light on top. The pieces are the game's water
 * (../water); this says where they go, on the painted pond
 * (plaza-pond-art.ts). plaza-scene.ts lays it under the fish and the lilies.
 */
import { canvas2d } from "../app/canvas2d";
import { smoothstep } from "../animation/fade-curves";
import { createMeltingLayer } from "../water/melting-layer";
import { LOOP, SHEETS } from "../water/sheets";
import { swell } from "../water/swell";
import {
  type Box,
  drawLoop,
  drawRings,
  drawSliver,
  drawWake,
  sliverAt,
  waterClock,
} from "../water/water-marks";

type G = CanvasRenderingContext2D;
/** How flat round things lie on the Plaza's ground. */
export const FLAT = 0.42;
export interface WaterFrame {
  time: number;
  /** Low graphics: the swell alone, fewer rings, no light on the bottom. */
  low: boolean;
  /** Reduce motion: all but still. */
  calm: boolean;
  /** 0 day .. 1 night. */
  night: number;
}
interface Pond {
  x: number;
  y: number;
  rx: number;
  ry: number;
}
interface Spot {
  x: number;
  y: number;
  r: number;
}
/** Something that just stirred the water. */
interface Stir {
  x: number;
  y: number;
  at: number;
  size: number;
}
const STIR_SECONDS = 2.6;
/** How far a wake turns from level (rad): more, and the duck's own body
 * hides one of its two arms. */
const WAKE_LEAN = 0.1;
/** A tile of the swell, px: flatter than it is wide, seen from above. */
const TILE_WIDE = 220,
  FACE = SHEETS["face-day"],
  /** The layer's pixels for one of the world's: a tile is laid at its own
   * size, so it needs no smoothing (half the cost). */
  SCALE = FACE.w / TILE_WIDE,
  TILE = { w: TILE_WIDE, h: FACE.h / SCALE } as const;
/** The same on Low graphics. */
const LOW_SCALE = 1.25;
/** How strong the swell stands. */
const SWELL = 0.6;
/** How much of the swell is hushed round the bobber, and how slowly. */
const HUSH = { most: 0.55, seconds: 0.8 } as const;

/** The painted pond's rim past its radii, px (plaza-pond-art.ts). */
const EDGE = 2;
/** The painted pond's own pixels for one of the world's. */
const FINE = 2;

export function createPlazaWater(
  pond: Pond,
  /** The painted pond, at its place in the world. */
  bed: (q: G) => void,
) {
  const { x: px, y: py, rx, ry } = pond,
    layer = createMeltingLayer({
      what: "the Plaza pond's water",
      stripes: 10,
      seconds: LOOP / FACE.frames,
      within: (g) => g.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2),
    }),
    /** As large as the painted pond, its edge and all. */
    box = {
      x: px - rx - EDGE,
      y: py - ry - EDGE,
      w: (rx + EDGE) * 2,
      h: (ry + EDGE) * 2,
    },
    tiles: Box[] = [],
    stirs: Stir[] = [],
    /** The way each swimmer goes, turned toward smoothly. */
    ways = new Map<object, { x: number; y: number; angle: number }>(),
    /** The calm round the bobber: how much of it is there. */
    hush = { k: 0, at: 0 };
  for (let x = px - rx; x < px + rx; x += TILE.w)
    for (let y = py - ry; y < py + ry; y += TILE.h)
      tiles.push([x, y, TILE.w, TILE.h]);
  const clock = (f: WaterFrame) => waterClock(f.time, f.calm);
  /** 0 at the bank .. 1 well inside. */
  const inside = (x: number, y: number) =>
    1 - smoothstep(0.84, 1, Math.hypot((x - px) / rx, (y - py) / ry));

  /** Rings lapping out from the foot of what stands in the water. */
  function laps(g: G, f: WaterFrame, feet: readonly Spot[]) {
    const t = clock(f);
    feet.forEach((p, i) => {
      if (f.low && i % 2) return;
      const every = 4.4 + (i % 3) * 0.9,
        k = (((t / every + i * 0.39) % 1) + 1) % 1,
        strong = 0.6 * (0.4 + 0.6 * inside(p.x, p.y));
      drawRings(g, "day", p.x, p.y, p.r * 0.75, p.r * 1.9, FLAT, k, strong);
    });
  }
  /** A patch of the bare bed, thinning outward, laid on the swell round the
   * bobber: the swell sinks there, so it and its rings stand out. */
  let patch: HTMLCanvasElement | null = null;
  function paintPatch(spot: Spot) {
    const flat = FLAT * 1.2,
      { r } = spot,
      patch = document.createElement("canvas");
    patch.width = r * 2 * FINE;
    patch.height = Math.ceil(r * 2 * flat * FINE);
    const q = canvas2d(patch, "the calm round the bobber");
    q.scale(FINE, FINE);
    q.translate(r - spot.x, r * flat - spot.y);
    bed(q);
    q.setTransform(FINE, 0, 0, FINE * flat, r * FINE, r * flat * FINE);
    const soft = q.createRadialGradient(0, 0, r * 0.3, 0, 0, r);
    soft.addColorStop(0, "rgba(0,0,0,1)");
    soft.addColorStop(1, "rgba(0,0,0,0)");
    q.globalCompositeOperation = "destination-in";
    q.fillStyle = soft;
    q.fillRect(-r, -r, r * 2, r * 2);
    return patch;
  }
  function hushed(q: G, { x, y, r }: Spot) {
    if (!patch || hush.k <= 0) return;
    const tall = r * FLAT * 1.2;
    const a0 = q.globalAlpha;
    q.globalAlpha = a0 * HUSH.most * smoothstep(0, 1, hush.k);
    q.drawImage(patch, x - r, y - tall, r * 2, tall * 2);
    q.globalAlpha = a0;
  }

  return {
    /** The pond: its bed, the light on it, the swell and the lapping rings. */
    draw(
      g: G,
      f: WaterFrame,
      /** What stands in the water. */
      feet: readonly Spot[],
      /** Where the bobber floats, and whether one is out. */
      bobber: Spot & { out: boolean },
    ) {
      const dt = Math.min(0.1, Math.max(0, f.time - hush.at));
      hush.at = f.time;
      hush.k = Math.min(
        1,
        Math.max(0, hush.k + (bobber.out ? dt : -dt) / HUSH.seconds),
      );
      // (Made with the pond's first frame, never as the line goes out.)
      patch ??= paintPatch(bobber);
      const place = { ...box, scale: f.low ? LOW_SCALE : SCALE };
      layer.lay(g, place, clock(f), (q, t, { top, end }) => {
        const rows = { top: box.y + top, end: box.y + end };
        q.translate(-box.x, -box.y);
        bed(q);
        // On the pond only, never past its edge.
        q.globalCompositeOperation = "source-atop";
        q.globalAlpha = SWELL;
        q.imageSmoothingEnabled = f.low;
        drawLoop(q, "face-day", t, tiles, rows);
        q.imageSmoothingEnabled = true;
        if (f.low || f.night >= 0.9) return;
        q.globalAlpha = 0.55 * (1 - f.night);
        drawLoop(q, "net-rim", t, [[px - rx, py - ry, rx * 2, ry * 2]], rows);
      });
      hushed(g, bobber);
      laps(g, f, feet);
    },
    /** The rings of what rose or fell, clipped by the caller to the pond. */
    rings(g: G, f: WaterFrame) {
      for (let i = stirs.length - 1; i >= 0; i--) {
        const s = stirs[i],
          k = (f.time - s.at) / STIR_SECONDS;
        if (k >= 1 || k < 0) stirs.splice(i, 1);
        else drawRings(g, "day", s.x, s.y, 3, s.size, FLAT, k, 0.95);
      }
    },
    /** A few slivers of the sun, by day. */
    sun(g: G, f: WaterFrame) {
      const day = 1 - f.night * 2,
        t = clock(f);
      if (f.low || day <= 0) return;
      for (let i = 0; i < 9; i++) {
        const { u, v, up } = sliverAt(i, t),
          x = px + (u - 0.5) * rx * 1.5,
          y = py + (v - 0.55) * ry * 1.3,
          strong = up * day * 0.9 * (0.65 + 0.35 * swell(x, y, t));
        drawSliver(g, "sun", x, y, 7 + u * 5, 3.4, strong * inside(x, y));
      }
    },
    /** The moon's broken path, laid over the night's shade: it hangs past
     * the far bank, so its light comes toward you, wider and more broken
     * nearer. */
    moon(
      g: G,
      f: WaterFrame,
      /** What floats there: no light lies on top of it. */
      covers: readonly Spot[],
    ) {
      const t = clock(f);
      for (let i = 0; i < (f.low ? 16 : 44); i++) {
        const { u, v, up } = sliverAt(i, t),
          x = px + 30 + (u - 0.5) * (18 + v * 62),
          y = py - ry * 0.84 + v * ry * 1.6,
          wide = 6 + v * 13,
          covered = covers.some(
            (c) =>
              Math.abs(c.x - x) < c.r + wide * 0.7 &&
              Math.abs(c.y - y) < c.r * 0.7 + 3,
          );
        if (covered) continue;
        const strong =
          up * f.night * (0.8 - v * 0.3) * (0.65 + 0.35 * swell(x, y, t));
        drawSliver(g, "moon", x, y, wide, 3 + v * 2, strong * inside(x, y));
      }
    },
    /** The wake of what swims at (x, y), `long` px behind it. */
    wake(g: G, who: object, x: number, y: number, long: number) {
      let w = ways.get(who);
      if (!w) ways.set(who, (w = { x, y, angle: 0 }));
      const dx = x - w.x,
        dy = (y - w.y) / FLAT;
      if (Math.hypot(dx, dy) > 0.02) {
        // Ducks are drawn from the side whatever way they swim: their wake
        // leaves the tail, turned only a little toward where they go.
        const lean = Math.max(
            -WAKE_LEAN,
            Math.min(WAKE_LEAN, Math.atan2(dy, Math.abs(dx))),
          ),
          want = dx < 0 ? Math.PI - lean : lean,
          off = Math.atan2(Math.sin(want - w.angle), Math.cos(want - w.angle));
        w.angle += off * 0.12;
      }
      w.x = x;
      w.y = y;
      const bow = x + Math.cos(w.angle) * 14;
      drawWake(g, "day", bow, y, w.angle, long, FLAT * 1.5, 0.85);
    },
    /** Something rose or fell here: rings spread from it. */
    stir(x: number, y: number, time: number, size = 46) {
      if (stirs.length < 8) stirs.push({ x, y, at: time, size });
    },
    /** How far something afloat at (x, y) is lifted now (px, down is +). */
    lift: (x: number, y: number, f: WaterFrame) =>
      f.low ? 0 : -swell(x, y, clock(f)) * (f.calm ? 0.6 : 2),
    /** The Plaza is closed: let its canvases go. */
    release() {
      layer.release();
      if (patch) patch.width = patch.height = 0;
      patch = null;
    },
  };
}
