/**
 * Candlewax Peaks' candles (chapter 6): pillars of old wax grown out of the
 * rock like stalagmites, none of them lit, and the wax plugs that ran down
 * over the steps and set hard when the fires went out. The Sky Terrace's
 * own wax-drip formations, seen from beside.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  rng,
  trace,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { PEAKS, aired, peaksShade, type PeaksLight } from "./peaks-light";
import { TREAD, columnAt, downFlight, type Flight } from "./peaks-rock";

/** Wax on a round thing, `u` across it (-1 west, 1 east): soft, never hard. */
export const waxTone = (u: number) => {
  const turn = Math.asin(Math.max(-1, Math.min(1, u)));
  return Math.cos(turn + 0.7) * 0.72 - 0.34;
};
/** Wax's colour at `k` light: from its warm shade through cream, no break. */
export function waxColour(light: PeaksLight, k: number, far: number): RGB {
  const base =
    k > 0
      ? mix(PEAKS.wax, PEAKS.waxLit, clamp01(k / 0.5))
      : mix(PEAKS.wax, PEAKS.waxShade, clamp01(-k / 0.45));
  return aired(light, base, k > 0 ? k * 0.3 : k * 0.62, far);
}

/** One candle: its foot at (x, y), `h` tall, `r` half its width. */
export function candle(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  r: number,
  seed: number,
  light: PeaksLight,
  far = 0,
) {
  const rr = rng(seed);
  const rim = r * 0.26,
    top = y - h;
  // Drips: each runs down its own way and ends in a bead.
  const drips = Array.from({ length: 5 + Math.floor(r / 9) }, (_, i) => {
    const u = -0.92 + ((i + rr() * 0.7) / (4.4 + Math.floor(r / 9))) * 1.84;
    return {
      u: Math.max(-0.95, Math.min(0.95, u)),
      len: h * (0.12 + rr() * rr() * 0.62),
      w: r * (0.13 + rr() * 0.12),
    };
  });
  const swell = (ty: number) => {
    const v = clamp01((ty - top) / h);
    // It widens where wax has pooled, and at its foot.
    return (
      r *
      (1 +
        (fbm(v * 3.2, seed, 7, 2) - 0.5) * 0.24 +
        clamp01((v - 0.8) / 0.2) ** 2 * 0.4)
    );
  };
  const side = (d: 1 | -1) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const ty = top + (i / 24) * h;
      pts.push([x + d * swell(ty), ty]);
    }
    return pts;
  };
  const shape = () => {
    trace(c, [
      ...side(-1),
      ...Array.from({ length: 9 }, (_, i): [number, number] => {
        const a = Math.PI - (i / 8) * Math.PI;
        return [x + Math.cos(a) * swell(y), y + Math.sin(a) * rim * 1.2];
      }),
      ...side(1).reverse(),
    ]);
  };
  shape();
  grain(
    c,
    { x: x - r * 1.6, y: top - 2, w: r * 3.2, h: h + rim * 2 + 4 },
    Math.max(1.2, r / 26),
    (tx, ty) => {
      const u = (tx - x) / swell(Math.min(y, ty));
      let k =
        waxTone(u) +
        (fbm(tx / (r * 0.5), ty / (r * 1.6), seed + 1, 3) - 0.5) * 0.3;
      // Smoke has browned its head; ash its foot.
      k -= clamp01(1 - (ty - top) / (r * 0.7)) * 0.05;
      k -= clamp01((ty - y + h * 0.16) / (h * 0.2)) * 0.32;
      k += (valueNoise(tx / 2, ty / 2, seed + 2) - 0.5) * 0.05;
      return [...waxColour(light, k, far), 255];
    },
  );
  shape();
  ink(c, Math.min(2.4, 1.1 + r / 22), 0.72 * (1 - far));
  for (const { u, len, w } of drips) {
    const dx = x + u * r * 0.98,
      foot = top + rim * 0.6 + len;
    const run = () => {
      c.beginPath();
      c.moveTo(dx - w * 0.7, top + rim * 0.2);
      c.quadraticCurveTo(
        dx - w * 0.5,
        top + len * 0.5,
        dx - w * 0.62,
        foot - w,
      );
      c.arc(
        dx,
        foot - w * 0.4,
        w * 0.78,
        Math.PI * 1.12,
        -Math.PI * 0.12,
        true,
      );
      c.quadraticCurveTo(
        dx + w * 0.5,
        top + len * 0.5,
        dx + w * 0.7,
        top + rim * 0.2,
      );
      c.closePath();
    };
    run();
    c.fillStyle = css(waxColour(light, waxTone(u) + 0.14, far));
    c.fill();
    c.beginPath();
    c.moveTo(dx + w * 0.72, top + len * 0.42);
    c.quadraticCurveTo(dx + w * 0.62, foot - w, dx + w * 0.5, foot + w * 0.1);
    c.quadraticCurveTo(dx, foot + w * 0.62, dx - w * 0.6, foot + w * 0.05);
    ink(c, Math.min(1.7, 0.8 + r / 30), 0.4 * (1 - far));
  }
  // Its head: the hollow, a dark wick leaning in it.
  c.beginPath();
  c.ellipse(x, top, r * 1.02, rim, 0, 0, Math.PI * 2);
  c.fillStyle = css(waxColour(light, 0.42, far));
  c.fill();
  ink(c, Math.min(2.2, 1 + r / 24), 0.7 * (1 - far));
  c.beginPath();
  c.ellipse(
    x + r * 0.05,
    top + rim * 0.12,
    r * 0.7,
    rim * 0.62,
    0,
    0,
    Math.PI * 2,
  );
  c.fillStyle = css(waxColour(light, -0.42, far));
  c.fill();
  c.beginPath();
  c.moveTo(x, top + rim * 0.2);
  c.quadraticCurveTo(x - r * 0.04, top - r * 0.34, x + r * 0.16, top - r * 0.5);
  c.lineCap = "round";
  c.lineWidth = pen(Math.max(1.6, r * 0.17));
  c.strokeStyle = css(aired(light, PEAKS.wick, 0, far));
  c.stroke();
}

/** Candles grown together, the tallest `s` high, in a pool of set wax. */
export function candleGroup(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  light: PeaksLight,
  far = 0,
) {
  const r = rng(seed * 13 + 1);
  const n = 2 + Math.floor(r() * 4);
  const lead = Math.floor(r() * n);
  let at = 0;
  const all = Array.from({ length: n }, (_, i) => {
    const tall = i === lead ? 1 : 0.24 + r() * 0.5;
    const half = s * (0.05 + r() * 0.05) * (i === lead ? 1.25 : 1);
    at += half * (i ? 0.92 : 0);
    const px = at;
    at += half * 0.92;
    return {
      x: px,
      h: s * tall,
      r: half,
      y: y + (1 - tall) * s * 0.055 + r() * s * 0.03,
    };
  });
  all.forEach((k) => (k.x += x - at / 2));
  all.sort((a, b) => a.y - b.y);
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(
        x + s * 0.2,
        y + s * 0.02,
        at * 0.6 + s * 0.2,
        s * 0.07,
        0,
        0,
        Math.PI * 2,
      );
      g.fill();
    },
    0.42 * (1 - far),
    s * 0.04,
  );
  waxPool(c, x, y + s * 0.035, at * 0.5 + s * 0.12, s * 0.07, seed, light, far);
  all.forEach((k, i) =>
    candle(c, k.x, k.y, k.h, k.r, seed * 7 + i, light, far),
  );
}

/** Wax run out on the ground and set: a low puddle with lobes. */
export function waxPool(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  seed: number,
  light: PeaksLight,
  far = 0,
) {
  const pts = Array.from({ length: 36 }, (_, i): [number, number] => {
    const a = (i / 36) * Math.PI * 2;
    const d =
      0.82 + fbm(Math.cos(a) * 1.8 + 4, Math.sin(a) * 1.8 + seed, 3, 3) * 0.36;
    return [x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d];
  });
  trace(c, pts);
  c.fillStyle = css(waxColour(light, -0.1, far));
  c.fill();
  ink(c, 1.5, 0.5 * (1 - far));
  c.save();
  c.translate(-rx * 0.03, -ry * 0.16);
  trace(
    c,
    pts.map(([px, py]) => [x + (px - x) * 0.86, y + (py - y) * 0.74]),
  );
  c.fillStyle = css(waxColour(light, 0.3, far));
  c.fill();
  c.restore();
}

/**
 * A flight of steps the old wax ran down and set on: a puddle on the bench
 * over its lip, one fall over treads and risers alike in runs side by side,
 * the steps' shape still swelling under it, and a pool spread on the ground
 * at its foot. Draw the steps first: their ends show past it.
 */
export function waxPlug(c: Ctx, f: Flight, light: PeaksLight) {
  const { x, top, foot, w0, w1, n, seed, far = 0 } = f;
  const h = foot - top,
    rise = h / n;
  waxPool(c, x, top - rise * 0.1, w0 * 0.66, rise * 0.7, seed, light, far);
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + w1 * 0.14, foot, w1 * 0.9, rise * 0.8, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.4 * (1 - far),
    w1 * 0.04,
  );
  waxPool(c, x, foot, w1 * 0.92, rise * 0.85, seed + 1, light, far);
  /** Its half width down there: it wanders, and spreads at both ends. */
  const half = (t: number, e: -1 | 1) => {
    const own = fbm(t * 5, e * 3 + seed, 5, 3) - 0.5;
    const spread =
      clamp01((0.12 - t) / 0.12) ** 2 * 0.2 +
      clamp01((t - 0.72) / 0.28) ** 2 * 0.42;
    const swell = Math.sin((t * n - 0.1) * Math.PI * 2) * 0.025;
    return downFlight(f, t)[2] * (0.84 + own * 0.42 + spread + swell);
  };
  const side = (e: -1 | 1) =>
    Array.from({ length: 73 }, (_, i): [number, number] => {
      const t = i / 72;
      return [x + e * half(t, e), top + h * t];
    });
  const [west, east] = [side(-1), side(1)];
  trace(c, [...west, ...[...east].reverse()]);
  // Runs side by side the whole way down, stout ones beside thin ones.
  const wide = w0 / 5;
  grain(
    c,
    { x: x - w1, y: top - 1, w: w1 * 2, h: h + 2 },
    Math.max(0.8, rise / 16),
    (tx, ty) => {
      const t = clamp01((ty - top) / h);
      const across = (tx - x) / downFlight(f, t)[2];
      const sway = (fbm(t * 2.2, across, seed + 3, 2) - 0.5) * wide * 1.5;
      const { id, u: part } = columnAt(
        across * (w0 / 2) + sway,
        wide,
        seed + 2,
      );
      const u = part * 2 - 1;
      // Soft swells over the steps' edges, nearly level across the runs.
      const step = Math.cos(
        (t * n - TREAD * 0.8 - (1 - u * u) * 0.14 + hash01(id, seed) * 0.16) *
          Math.PI *
          2,
      );
      let k =
        waxTone(u * 0.92) * 0.6 +
        step * 0.085 +
        (hash01(id, seed + 5) - 0.5) * 0.16 -
        across * 0.14 -
        0.04;
      k += (fbm(tx / 14, ty / 22, seed + 4, 3) - 0.5) * 0.12;
      // Flat where it comes over the lip, and where it runs into its pool.
      const flat = Math.max(
        clamp01((0.09 - t) / 0.09),
        clamp01((t - 0.86 - hash01(id, seed + 6) * 0.08) / 0.06),
      );
      k += (0.28 - k) * flat;
      return [...waxColour(light, k, far), 255];
    },
  );
  // Its two edges; its head and its foot are one with the puddles there.
  for (const edge of [west, east]) {
    c.beginPath();
    edge.slice(3, 66).forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    ink(c, Math.min(2, 1 + w0 / 120), 0.55 * (1 - far));
  }
}
