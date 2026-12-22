/**
 * What lies past Candlewax Peaks (chapter 6): the dusk over the volcanic
 * field, streaks of smoke lit from below, the far cones with a thread of
 * lava down each, and the field's rivers far under the slope.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  blob,
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  ink,
  mix,
  pen,
  rng,
  texture,
  trace,
  veil,
  type Ctx,
  type RGB,
} from "./brush";
import { PEAKS, aired, under, type PeaksLight } from "./peaks-light";

const { w: W, h: H } = FRAME;

/** The sky, whole frame, its last stop at `foot` (the horizon). */
export function peaksDome(c: Ctx, light: PeaksLight, foot = H * HORIZON) {
  const g = c.createLinearGradient(0, 0, 0, foot);
  for (const [at, col] of light.sky) g.addColorStop(at, css(col));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  // The afterglow, low in the west.
  bloom(c, W * 0.2, foot, W * 0.42, H * 0.42, light.sky.at(-1)![1], 0.5);
  // A brush's unevenness, so no band shows.
  texture(c, 0, 0, W, foot + 20, 6, (x, y) => {
    const n = fbm(x / 420, y / 60, 3, 4) - 0.5;
    return n > 0 ? [...light.cloud[0], n * 46] : [...light.cloud[2], -n * 60];
  });
  if (light.stars > 0) starDust(c, light, foot);
}

/** Stars in the upper sky, more toward the top; a few with a soft bloom. */
function starDust(c: Ctx, light: PeaksLight, foot: number) {
  const r = rng(61);
  const n = Math.round(230 * light.stars);
  for (let i = 0; i < n; i++) {
    const x = r() * W,
      y = r() ** 1.7 * foot * (0.35 + light.stars * 0.4);
    const size = 0.8 + r() ** 3 * 1.9;
    const a = (0.35 + r() * 0.6) * clamp01(1.15 - y / (foot * 0.8));
    if (size > 2.3)
      blob(c, x, y, size * 4, size * 4, [255, 238, 214], a * 0.35);
    c.beginPath();
    c.arc(x, y, size, 0, Math.PI * 2);
    c.fillStyle = css([255, 244, 226], a);
    c.fill();
  }
}

/**
 * Long banks of thin smoke cloud across the sky, their undersides lit by
 * the west and the lava: [x, y, length, thickness] each.
 */
export function smokeBanks(
  c: Ctx,
  banks: readonly (readonly [number, number, number, number])[],
  light: PeaksLight,
  seed = 5,
) {
  const [lit, body, dark] = light.cloud;
  banks.forEach(([x, y, len, thick], i) => {
    const s = seed + i * 11;
    const box = { x: x - len / 2, y: y - thick * 1.4, w: len, h: thick * 3 };
    texture(c, box.x, box.y, box.w, box.h, 3, (tx, ty) => {
      const u = (tx - box.x) / box.w,
        v = (ty - y) / thick;
      const ends = clamp01(Math.sin(Math.PI * clamp01(u)) * 1.5);
      // A long, combed noise: strands that thin out to each end.
      const n = fbm(tx / 260 + ty / 90, ty / 17, s, 4);
      const shape = 1 - Math.abs(v + (fbm(tx / 190, 2, s + 1, 3) - 0.5) * 1.6);
      const a = clamp01((n * 1.25 + shape * 0.75 - 0.86) * 2.6) * ends;
      const low = clamp01(v * 0.7 + 0.45 + (n - 0.5) * 0.8);
      const col = mix(
        mix(dark, body, clamp01(low * 1.6)),
        lit,
        clamp01(low * 1.5 - 0.62),
      );
      return [...col, a * 200];
    });
  });
}

/** A volcano's outline: concave sides up to a small crater. */
function cone(
  x: number,
  foot: number,
  w: number,
  h: number,
  seed: number,
): [number, number][] {
  const pts: [number, number][] = [];
  const lip = 0.09;
  for (let i = 0; i <= 60; i++) {
    const u = -1 + (i / 60) * 2,
      a = Math.abs(u);
    const rise =
      a < lip ? 1 - (1 - a / lip) * 0.05 : ((1 - a) / (1 - lip)) ** 1.75;
    const rough = (fbm(u * 6, 1, seed, 3) - 0.5) * h * 0.09 * clamp01(a * 6);
    pts.push([x + (u * w) / 2, foot - rise * h + rough]);
  }
  return pts;
}

/** A far volcano with its thread of lava and a leaning plume. */
export function farCone(
  c: Ctx,
  o: {
    x: number;
    foot: number;
    w: number;
    h: number;
    seed: number;
    far: number;
    plume?: boolean;
  },
  light: PeaksLight,
) {
  const { x, foot, w, h, seed, far, plume } = o;
  const pts = cone(x, foot, w, h, seed);
  const top = foot - h;
  if (plume) {
    const r = rng(seed + 3);
    for (let i = 0; i < 26; i++) {
      const t = i / 25;
      blob(
        c,
        x + t * t * h * 1.5 + (r() - 0.5) * h * 0.1,
        top - t * h * 0.62 + (r() - 0.5) * 8,
        h * (0.05 + t * 0.22),
        h * (0.045 + t * 0.12),
        mix(light.cloud[1], light.cloud[2], r() * 0.7),
        0.42 * (1 - t) + 0.05,
      );
    }
    bloom(c, x, top, h * 0.2, h * 0.16, PEAKS.lava, 0.55);
  }
  trace(c, pts);
  grain(c, { x: x - w / 2, y: top - 8, w, h: h + 12 }, 3, (tx, ty) => {
    const side = (tx - x) / (w * 0.34);
    const gully = fbm(
      (tx - x) / (18 + (ty - top) * 0.2),
      ty / 120,
      seed + 1,
      3,
    );
    const down = clamp01((ty - top) / h);
    const col = aired(
      light,
      PEAKS.basalt,
      -side * 0.5 + (gully - 0.5) * 0.55 - 0.12,
      far + down * down * (0.94 - far) * 0.8,
    );
    return [...col, 255];
  });
  // The thread of lava, wandering down from the lip and going out: each
  // stretch thinner and dimmer than the one above it.
  const r = rng(seed + 9);
  const thread: [number, number][] = [[x + w * 0.012, top + 3]];
  const stretches = 13;
  for (let i = 0; i < stretches; i++) {
    const [lx, ly] = thread[i];
    thread.push([lx + (r() - 0.38) * w * 0.026, ly + h * 0.055]);
  }
  c.lineJoin = "round";
  for (const [k, col, a] of [
    [5, PEAKS.lavaDeep, 0.35],
    [2.4, PEAKS.lava, 0.9],
    [1, PEAKS.lavaCore, 0.95],
  ] as const)
    for (let i = 0; i < stretches; i++) {
      const left = 1 - i / stretches;
      c.beginPath();
      c.moveTo(...thread[i]);
      c.lineTo(...thread[i + 1]);
      c.lineCap = "butt";
      c.lineWidth = pen(k * (w / 520 + 0.5) * (0.4 + left * 0.6));
      c.strokeStyle = css(mix(col, light.haze, far * 0.3), a * left ** 0.8);
      c.stroke();
    }
  trace(c, pts);
  ink(c, 1.4, 0.28 * (1 - far));
}

/**
 * The field under the slope, from the horizon down to `foot`: dark crust
 * paling far off, and rivers of lava that widen as they come.
 */
export function lavaField(
  c: Ctx,
  foot: number,
  rivers: readonly { from: number; to: number; seed: number; w: number }[],
  light: PeaksLight,
  top = H * HORIZON,
) {
  c.beginPath();
  c.rect(0, top, W, foot - top);
  grain(c, { x: 0, y: top, w: W, h: foot - top }, 3, (x, y) => {
    const d = clamp01((y - top) / (foot - top));
    const n = fbm(x / (40 + d * 120), y / (5 + d * 26), 8, 4);
    return [
      ...aired(light, PEAKS.basaltShade, (n - 0.42) * 0.9, 0.86 - d * 0.6),
      255,
    ];
  });
  for (const { from, to, seed, w } of rivers) {
    const mid = (v: number) =>
      from +
      (to - from) * v ** 1.4 +
      Math.sin(v * 5 + seed) * 70 * v +
      (fbm(v * 3, seed, 4, 2) - 0.5) * 150 * v;
    const half = (v: number) => 1.5 + w * v ** 1.7;
    const bank = (k: number) => {
      const l: [number, number][] = [],
        rr: [number, number][] = [];
      for (let i = 0; i <= 80; i++) {
        const v = i / 80,
          y = top + 3 + v * (foot - top);
        const wob = 1 + (fbm(v * 22, seed + 1, 5, 2) - 0.5) * 0.8;
        l.push([mid(v) - half(v) * k * wob, y]);
        rr.push([mid(v) + half(v) * k * (2 - wob), y]);
      }
      return [...l, ...rr.reverse()];
    };
    c.save();
    c.filter = "blur(9px)";
    trace(c, bank(2.2));
    c.fillStyle = css(PEAKS.lavaDeep, 0.45);
    c.fill();
    c.restore();
    trace(c, bank(1));
    const xs = bank(1).map(([x]) => x);
    const x0 = Math.min(...xs) - 4,
      x1 = Math.max(...xs) + 4;
    grain(c, { x: x0, y: top, w: x1 - x0, h: foot - top }, 2.5, (x, y) => {
      const v = clamp01((y - top) / (foot - top));
      // Plates of cooled crust ride on it; it glows between them.
      const s = 6 + v * 34;
      const crack = Math.abs(
        fbm(x / s, (y - top) / (s * 0.42), seed + 6, 3) - 0.5,
      );
      const edge = clamp01(1 - Math.abs(x - mid(v)) / (half(v) + 1));
      const hot = clamp01(1 - crack * 9) * 0.7 + edge * 0.35;
      const col: RGB =
        hot > 0.62
          ? mix(PEAKS.lava, PEAKS.lavaCore, clamp01((hot - 0.62) * 2.6))
          : mix(
              under(light, PEAKS.basaltShade, -0.2),
              PEAKS.lavaDeep,
              clamp01(hot * 1.7),
            );
      return [
        ...mix(mix(PEAKS.lava, col, clamp01(v * 3)), light.haze, 0.3 * (1 - v)),
        255,
      ];
    });
  }
  veil(c, 0, W, top - 26, top + 40, light.sky.at(-1)![1], 0, 0.42);
  veil(c, 0, W, top + 40, top + 120, light.sky.at(-1)![1], 0.42, 0);
}
