/**
 * The water's pieces, painted pixel by pixel once: each has a lit face
 * toward the sky, a darker back and ends that thin to nothing, in the
 * water's own blues. What draws them only moves, turns and fades them.
 *
 *   ripple     one low wavelet, five shapes
 *   ring       the swell a rising fish or a bobber sends out
 *   wake       the two arms behind a swimming duck or fish
 *   glint      a sliver of light, pointed at both ends
 *   surface    the whole face of the water, a loop of frames (tiles)
 *   net        light on the bottom of the shallows, a loop of frames (tiles)
 */
import { smoothstep } from "../../animation/fade-curves";

/** The water's light and dark side, by day and by night ("r,g,b"). */
export const TONES = {
  day: { lit: [196, 238, 244], deep: [10, 74, 112], net: [226, 255, 236] },
  night: { lit: [150, 182, 236], deep: [6, 20, 58], net: [150, 190, 230] },
} as const;
export type Tone = keyof typeof TONES;
type RGB = readonly [number, number, number];

/** A canvas filled pixel by pixel: `at` gives light (> 0) or dark (< 0). */
function relief(
  w: number,
  h: number,
  tone: Tone,
  at: (x: number, y: number) => number,
): HTMLCanvasElement {
  const { lit, deep } = TONES[tone];
  return pixels(w, h, (x, y) => {
    const v = at(x, y);
    return [v > 0 ? lit : deep, Math.min(1, Math.abs(v))];
  });
}
function pixels(
  w: number,
  h: number,
  at: (x: number, y: number) => [RGB, number],
): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const g = cv.getContext("2d")!,
    img = g.createImageData(w, h);
  for (let y = 0, o = 0; y < h; y++)
    for (let x = 0; x < w; x++, o += 4) {
      const [c, a] = at(x, y);
      img.data[o] = c[0];
      img.data[o + 1] = c[1];
      img.data[o + 2] = c[2];
      img.data[o + 3] = a * 255;
    }
  g.putImageData(img, 0, 0);
  return cv;
}
const kept = new Map<string, HTMLCanvasElement>();
const once = (key: string, make: () => HTMLCanvasElement) => {
  let cv = kept.get(key);
  if (!cv) kept.set(key, (cv = make()));
  return cv;
};
/** A soft hump: 1 in the middle, 0 from `r` away. */
const hump = (d: number, r: number) => 1 - smoothstep(0, r, Math.abs(d));

export const RIPPLES = 5;
/** A ripple's canvas. */
export const RIPPLE = { w: 224, h: 112 } as const;
/** The low waves of one ripple, the first the fullest: how far down its
 * canvas each lies, how far aside, how long and how strong. */
const FAMILY = [
  [0.3, 0, 0.94, 1],
  [0.53, 0.16, 0.62, 0.8],
  [0.73, -0.12, 0.42, 0.55],
] as const;
/** One ripple: a small family of low waves, each with a lit face above and
 * its shaded back below, thinning to nothing at both ends. */
export const ripple = (kind: number, tone: Tone) =>
  once(`ripple:${kind}:${tone}`, () =>
    relief(RIPPLE.w, RIPPLE.h, tone, (px, py) => {
      let v = 0;
      FAMILY.forEach(([down, aside, long, strong], n) => {
        const k = kind * 1.9 + n * 2.3,
          side = kind % 2 ? -1 : 1,
          u = ((px / RIPPLE.w) * 2 - 1 - aside * side) / long,
          lean = 0.3 * Math.sin(k * 2.3 + 1),
          body = 1 - ((u - lean) / (1 + (u > lean ? -lean : lean))) ** 2;
        if (body <= 0) return;
        const full = Math.sqrt(body) * (0.85 + 0.15 * Math.sin(u * 7 + k)),
          crest =
            RIPPLE.h * down -
            full * 6 * long +
            Math.sin(u * 3.1 + k * 1.7) * 3.4 * body,
          d = (py - crest) / (2 + full * 15 * (0.55 + 0.45 * long)),
          face = hump(d + 0.1, 0.62),
          back = hump(d - 0.78, 0.85);
        v += (face * 0.72 - back * 0.72) * body * strong;
      });
      return v;
    }),
  );

export const RING = 256;
/** Rings of swell, 1 across at the outer one: two ridges, uneven round. */
export const ring = (tone: Tone) =>
  once(`ring:${tone}`, () =>
    relief(RING, RING, tone, (px, py) => {
      const x = (px / RING) * 2 - 1,
        y = (py / RING) * 2 - 1,
        r = Math.hypot(x, y),
        a = Math.atan2(y, x),
        wob = 0.014 * Math.sin(a * 3 + 1) + 0.01 * Math.sin(a * 5),
        // Uneven strength round it: a ring on real water is never one line.
        even = 0.72 + 0.2 * Math.sin(a * 2 + 0.6) + 0.12 * Math.sin(a * 5 + 2);
      let v = 0;
      for (const [at, k] of [
        [0.84, 1],
        [0.55, 0.6],
      ]) {
        const d = r - at - wob;
        v += (hump(d, 0.07) * 0.95 - hump(d + 0.105, 0.095) * 0.6) * k;
      }
      // Its far side shows the sky, its near side its own shade.
      return v * even * (v > 0 ? 0.8 - y * 0.25 : 0.8 + y * 0.3);
    }),
  );

export const WAKE = { w: 224, h: 112 } as const;
/** The wake of what swims toward +x, its bow at the right edge's middle. */
export const wake = (tone: Tone) =>
  once(`wake:${tone}`, () =>
    relief(WAKE.w, WAKE.h, tone, (px, py) => {
      const back = 1 - px / WAKE.w,
        y = (py / WAKE.h) * 2 - 1,
        side = Math.abs(y),
        fade = smoothstep(0, 0.08, back) * (1 - smoothstep(0.35, 1, back)),
        arm = 0.1 + back * 0.72 + Math.sin(back * 16) * 0.016,
        d = side - arm,
        wide = 0.05 + back * 0.09;
      // Each arm is a row of short ripples, one behind the other.
      const row = 0.5 + 0.5 * Math.sin(back * 34 - d * 16);
      let v =
        hump(d, wide * 1.5) * (0.14 + 0.62 * row) -
        hump(d + wide * 1.5, wide * 1.6) * (0.5 - 0.3 * row);
      // Low cross ripples between the arms.
      if (side < arm)
        v +=
          Math.sin(back * 44 + side * 5) *
          0.16 *
          (1 - side / arm) *
          smoothstep(0.1, 0.3, back);
      return v * fade;
    }),
  );

/** A sliver of the sun or the moon on the water. */
export const glint = (color: RGB) =>
  once(`glint:${color}`, () =>
    pixels(64, 16, (px, py) => {
      const u = (px + 0.5) / 32 - 1,
        full = (1 - u * u) ** 1.4;
      return [color, hump((py - 7.5) / 7, Math.max(0.02, full)) * full ** 0.3];
    }),
  );

/* -------------------------------------------------- loops of frames */

/** Seconds one loop of the surface or of the net takes. */
export const LOOP = 7.2;
export interface Sheet {
  cv: HTMLCanvasElement;
  /** A frame's size and how many there are, one under the other. */
  w: number;
  h: number;
  frames: number;
}
const sheets = new Map<string, Sheet>();
function sheet(
  key: string,
  w: number,
  h: number,
  frames: number,
  make: (h: number) => HTMLCanvasElement,
): Sheet {
  let s = sheets.get(key);
  if (!s) sheets.set(key, (s = { cv: make(h * frames), w, h, frames }));
  return s;
}

/** Waves that close on themselves across a tile and round the loop:
 * whole cycles across, down and in time. */
const CROSSING = [
  [2, 3, 1, 1],
  [-1, 4, 1, 0.9],
  [3, 2, -1, 0.7],
  [1, -5, 2, 0.75],
  [-3, 5, 2, 0.6],
  [4, 5, 1, 0.5],
  [-2, 7, -2, 0.5],
  [5, -4, 2, 0.35],
] as const;
const SUM = CROSSING.reduce((s, w) => s + w[3], 0);
const STEPS = 4096;
const SINE = Float32Array.from({ length: STEPS }, (_, i) =>
  Math.sin((i / STEPS) * Math.PI * 2),
);
/** The tile's height at (u, v) and the loop's moment, each 0..1. */
function height(u: number, v: number, t: number) {
  let h = 0;
  for (let i = 0; i < CROSSING.length; i++) {
    const [kx, ky, w, a] = CROSSING[i];
    const c = kx * u + ky * v - w * t + i * 0.37;
    h += a * SINE[((c - Math.floor(c)) * STEPS) & (STEPS - 1)];
  }
  return h / SUM;
}

/** The face of the water: crests lit, their backs dark, flat water clear. */
export const surface = (tone: Tone) =>
  sheet(`surface:${tone}`, 320, 208, 20, (tall) =>
    relief(320, tall, tone, (x, py) => {
      const f = Math.floor(py / 208),
        u = x / 320,
        v = (py - f * 208) / 208,
        t = f / 20,
        h = height(u, v, t),
        // Up the wave's face, toward the far side: what it shows the sky.
        slope = height(u, v + 0.012, t) - height(u, v - 0.012, t),
        s = slope * 3.6,
        // The thin bright line where the lit face turns over.
        crest = hump(s - 0.62, 0.2) * smoothstep(0, 0.35, h);
      return s > 0
        ? smoothstep(0.42, 0.95, s) * 0.5 +
            smoothstep(0.1, 0.6, s) * 0.1 +
            crest * 0.22
        : -smoothstep(0.16, 0.9, -s) * 0.6;
    }),
  );

/** Light gathered by the swell into a net on the bottom (`mask`: how much
 * of it shows at a place of the picture, each 0..1). */
const netSheet = (
  key: string,
  w: number,
  h: number,
  across: number,
  mask: (u: number, v: number) => number,
) =>
  sheet(key, w, h, 16, (tall) =>
    pixels(w, tall, (x, py) => {
      const f = Math.floor(py / h),
        u = x / w,
        v = (py - f * h) / h,
        much = mask(u, v);
      return [
        TONES.day.net,
        much > 0.01
          ? much * caustic((u * across) % 1, (v * across) % 1, f / 16)
          : 0,
      ];
    }),
  );
/** The Plaza pond's whole bottom: over the sand, gone over the deep. */
export const pondNet = () =>
  netSheet("net:pond", 330, 177, 2, (u, v) => {
    const r = Math.hypot(u * 2 - 1, v * 2 - 1);
    return smoothstep(0.62, 0.92, r) * (1 - smoothstep(0.97, 1, r));
  });
/** The close-up's sand near your feet: a strip, fading up into the deep. */
export const nearNet = () =>
  netSheet("net:near", 256, 96, 1, (_, v) => smoothstep(0.05, 0.8, v));
/** A net of light that closes across a tile and round the loop (after the
 * well-known tileable caustic: the same turn folded a few times over). */
function caustic(u: number, v: number, t: number) {
  const TAU = Math.PI * 2,
    px = u * TAU * 2 - 250,
    py = v * TAU * 2 - 250,
    turn = t * TAU;
  let ix = px,
    iy = py,
    c = 1;
  for (let n = 0; n < 4; n++) {
    const q = turn * (n % 2 ? -1 : 1) + n * 1.7,
      nx = px + Math.cos(q - ix) + Math.sin(q + iy),
      ny = py + Math.sin(q - iy) + Math.cos(q + ix);
    ix = nx;
    iy = ny;
    c +=
      1 /
      Math.hypot(
        px / (Math.sin(ix + q) / 0.005),
        py / (Math.cos(iy + q) / 0.005),
      );
  }
  c = 1.17 - (c / 4) ** 1.4;
  return Math.min(1, Math.max(0, Math.abs(c) ** 8));
}

/** Draw a moment of a loop's frame into a box, melting into the next. */
export function drawLoop(
  g: CanvasRenderingContext2D,
  s: Sheet,
  time: number,
  boxes: readonly (readonly [number, number, number, number])[],
) {
  const at = ((((time / LOOP) % 1) + 1) % 1) * s.frames,
    f = Math.floor(at),
    k = at - f,
    a0 = g.globalAlpha;
  for (const [i, a] of [
    [f, 1 - k],
    [(f + 1) % s.frames, k],
  ]) {
    if (a < 0.02) continue;
    g.globalAlpha = a0 * a;
    for (const [x, y, w, h] of boxes)
      g.drawImage(s.cv, 0, i * s.h, s.w, s.h, x, y, w, h);
  }
  g.globalAlpha = a0;
}
