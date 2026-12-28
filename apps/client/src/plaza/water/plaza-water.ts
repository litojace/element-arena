/**
 * The pond's moving water on the Plaza, seen from above: the light on its
 * bottom, its ripples, the rings of what stirs it, and the sun's or the
 * moon's light on top. plaza-scene.ts lays it between the painted pond
 * (plaza-pond-art.ts) and the lily pads.
 */
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import type { WaterLook } from "./look";
import {
  RIPPLE_SHAPE,
  drawRings,
  drawRipple,
  drawWake,
  rippleAt,
} from "./moves";
import { hash, swell } from "./swell";
import { createWaterLayer } from "./water-layer";
import { drawLoop, glint, pondNet, surface as surfaceSheet } from "./water-art";

type G = CanvasRenderingContext2D;
/** How round things lie flat on the Plaza's ground. */
export const FLAT = 0.42;
export interface WaterFrame {
  time: number;
  /** Low graphics: fewer ripples, and the bottom's light left out. */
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
const SUN = [255, 252, 236] as const,
  MOON = [214, 226, 255] as const;

export function createPlazaWater(pond: Pond) {
  const net = createWaterLayer("the light on the Plaza pond's bottom", 12),
    surface = createWaterLayer("the Plaza pond's face", 30),
    box = {
      x: pond.x - pond.rx,
      y: pond.y - pond.ry,
      w: pond.rx * 2,
      h: pond.ry * 2,
    },
    stirs: Stir[] = [],
    /** The way each swimmer goes, turned toward smoothly. */
    ways = new Map<object, { x: number; y: number; angle: number }>();
  /** 0 at the bank .. 1 well inside. */
  const inside = (x: number, y: number, soft = 0.16) =>
    1 -
    smoothstep(
      1 - soft,
      1,
      Math.hypot((x - pond.x) / pond.rx, (y - pond.y) / pond.ry),
    );
  const clock = (f: WaterFrame) => (f.calm ? f.time * 0.25 : f.time);

  /** The light the swell gathers on the bottom, where it is shallow. */
  function bottom(g: G, f: WaterFrame) {
    if (f.low || f.night > 0.9) return;
    const { x, y, rx, ry } = pond,
      a0 = g.globalAlpha;
    g.save();
    // Only the shallows: the net is clear over the deep, and past the bank.
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    g.ellipse(x, y, rx * 0.6, ry * 0.6, 0, 0, Math.PI * 2, true);
    g.clip();
    g.globalAlpha = a0 * 0.55 * (1 - f.night);
    net.lay(g, box, 1, f.time, "", (q) =>
      drawLoop(q, pondNet(), clock(f), [[0, 0, box.w, box.h]]),
    );
    g.restore();
  }

  /** a: drawn ripples, gathered where the breeze touches the water. */
  function ripples(g: G, f: WaterFrame) {
    const n = f.low ? 10 : 26,
      t = clock(f),
      a0 = g.globalAlpha,
      fine = g.imageSmoothingQuality;
    g.imageSmoothingQuality = "low"; // soft pieces: the fine one shows nothing
    for (let i = 0; i < n; i++) {
      const r = rippleAt(i, t, f.calm),
        turn = r.a * Math.PI * 2,
        out = Math.sqrt(r.b) * 0.92,
        wide = 62 * r.size,
        x = pond.x + Math.cos(turn) * out * pond.rx + r.sx * wide,
        y = pond.y + Math.sin(turn) * out * pond.ry + r.sy * wide * 0.5,
        // A breath of wind wandering over the pond.
        breeze = 0.5 + 0.5 * Math.sin(x * 0.017 - y * 0.02 - t * 0.35),
        up = r.up * inside(x, y, 0.3) * (0.4 + 0.6 * breeze);
      if (up < 0.02) continue;
      g.globalAlpha = a0 * up * 0.85;
      drawRipple(g, r, "day", x, y, wide, wide * RIPPLE_SHAPE * 0.8);
    }
    g.imageSmoothingQuality = fine;
    g.globalAlpha = a0;
  }

  /** b: the whole face of the water in one crossing swell. */
  function face(g: G, f: WaterFrame) {
    const a0 = g.globalAlpha,
      // Flatter than it is wide: water seen from a little above.
      w = 220,
      h = 79,
      boxes: [number, number, number, number][] = [];
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 3; j++) boxes.push([i * w, j * h, w, h]);
    g.globalAlpha = a0 * 0.6;
    surface.lay(g, box, f.low ? 0.8 : 1.3, f.time, "", (q) =>
      drawLoop(q, surfaceSheet("day"), clock(f), boxes),
    );
    g.globalAlpha = a0;
  }

  /** A sliver of light `up` 0..1 through its glow, on water that is clear. */
  function sliver(
    g: G,
    f: WaterFrame,
    color: readonly [number, number, number],
    x: number,
    y: number,
    wide: number,
    tall: number,
    a: number,
  ) {
    const much = a * inside(x, y) * (0.65 + 0.35 * swell(x, y, clock(f)));
    if (much < 0.02) return;
    g.globalAlpha = Math.min(1, much);
    g.drawImage(glint(color), x - wide, y - tall / 2, wide * 2, tall);
  }
  /** Sliver `i` of a set this moment: its place (0..1 twice) and strength. */
  const shining = (i: number, t: number) => {
    const p = t / (1.7 + hash(i, 40) * 1.6) + hash(i, 41),
      life = Math.floor(p);
    return {
      u: hash(i, life + 50),
      v: hash(i + 90, life + 50),
      up: fadeInOut(p - life, 0.4, 0.5),
    };
  };
  /** A few slivers of the sun, by day. */
  function sun(g: G, f: WaterFrame) {
    const day = 1 - f.night * 2;
    if (f.low || day <= 0) return;
    const a0 = g.globalAlpha;
    for (let i = 0; i < 9; i++) {
      const { u, v, up } = shining(i, clock(f)),
        x = pond.x + (u - 0.5) * pond.rx * 1.5,
        y = pond.y + (v - 0.55) * pond.ry * 1.3;
      sliver(g, f, SUN, x, y, 7 + u * 5, 3.4, a0 * up * day * 0.9);
    }
    g.globalAlpha = a0;
  }
  /** The moon's broken path, laid over the night's shade: it hangs past the
   * far bank, so its light comes toward you, wider and more broken nearer. */
  function moon(
    g: G,
    f: WaterFrame,
    /** What floats there: no light lies on top of it. */
    covers: readonly { x: number; y: number; r: number }[],
  ) {
    const a0 = g.globalAlpha,
      n = f.low ? 16 : 44;
    for (let i = 0; i < n; i++) {
      const { u, v, up } = shining(i, clock(f)),
        x = pond.x + 30 + (u - 0.5) * (18 + v * 62),
        y = pond.y - pond.ry * 0.84 + v * pond.ry * 1.6,
        wide = 6 + v * 13;
      if (
        covers.some(
          (c) =>
            Math.abs(c.x - x) < c.r + wide * 0.7 &&
            Math.abs(c.y - y) < c.r * 0.7 + 3,
        )
      )
        continue;
      sliver(
        g,
        f,
        MOON,
        x,
        y,
        wide,
        3 + v * 2,
        a0 * up * f.night * (0.8 - v * 0.3),
      );
    }
    g.globalAlpha = a0;
  }

  return {
    /** The light on the bottom, the water's face and what stirs it. */
    over(
      g: G,
      f: WaterFrame,
      look: WaterLook,
      /** What stands in the water: rings lap out from its foot. */
      feet: readonly { x: number; y: number; r: number }[],
    ) {
      bottom(g, f);
      if (look === "a") ripples(g, f);
      else face(g, f);
      const t = clock(f);
      feet.forEach((p, i) => {
        if (f.low && i % 2) return;
        const every = 4.4 + (i % 3) * 0.9,
          k = (((t / every + i * 0.39) % 1) + 1) % 1;
        drawRings(
          g,
          "day",
          p.x,
          p.y,
          p.r * 0.75,
          p.r * 1.9,
          FLAT,
          k,
          0.6 * (0.4 + 0.6 * inside(p.x, p.y)),
        );
      });
      for (let i = stirs.length - 1; i >= 0; i--) {
        const s = stirs[i],
          k = (f.time - s.at) / STIR_SECONDS;
        if (k >= 1 || k < 0) stirs.splice(i, 1);
        else drawRings(g, "day", s.x, s.y, 3, s.size, FLAT, k, 0.95);
      }
    },
    sun,
    moon,
    /** The wake of what swims at (x, y); none while it stands still. */
    wake(g: G, f: WaterFrame, who: object, x: number, y: number, long: number) {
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
      drawWake(
        g,
        "day",
        x + Math.cos(w.angle) * 14,
        y,
        w.angle,
        long,
        FLAT * 1.5,
        0.85,
      );
    },
    /** Something rose or fell here: rings spread from it. */
    stir(x: number, y: number, time: number, size = 46) {
      if (stirs.length < 8) stirs.push({ x, y, at: time, size });
    },
    /** How far something afloat at (x, y) is lifted now (px, down is +). */
    lift: (x: number, y: number, f: WaterFrame) =>
      f.low ? 0 : -swell(x, y, clock(f)) * (f.calm ? 0.6 : 2),
  };
}
