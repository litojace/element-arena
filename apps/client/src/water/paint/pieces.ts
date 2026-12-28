/**
 * The water's pieces, painted pixel by pixel (scripts/water-paint, never in
 * the game). Each has a lit face toward the sky, a darker back and ends that
 * thin to nothing, in the water's own blues; what draws them only moves,
 * turns and fades them. What each is: ../sheets.ts.
 */
import { smoothstep } from "../../animation/fade-curves";
import { COLUMNS, SHEETS, frameAt, type SheetName, type Tone } from "../sheets";

/** The water's light and dark side, by day and by night ("r,g,b"). */
const TONES = {
  day: { lit: [196, 238, 244], deep: [10, 74, 112], net: [226, 255, 236] },
  night: { lit: [150, 182, 236], deep: [6, 20, 58], net: [150, 190, 230] },
} as const;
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
      // In steps of 4 of 255: too small to see, and half the file.
      img.data[o + 3] = Math.round(a * 63.75) * 4;
    }
  g.putImageData(img, 0, 0);
  return cv;
}
/** A soft hump: 1 in the middle, 0 from `r` away. */
const hump = (d: number, r: number) => 1 - smoothstep(0, r, Math.abs(d));

/** Rings of swell, 1 across at the outer one: two ridges, uneven round. */
const ring = (size: "ring-day" | "ringlet-day", tone: Tone) => {
  const { w, h } = SHEETS[size];
  return relief(w, h, tone, (px, py) => {
    const x = ((px + 0.5) / w) * 2 - 1,
      y = ((py + 0.5) / h) * 2 - 1,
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
  });
};

const WAKE = SHEETS["wake-day"];
/** The wake of what swims toward +x, its bow at the right edge's middle. */
const wake = (tone: Tone) =>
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
  });

/** A sliver of the sun or the moon on the water. */
const glint = (color: RGB) =>
  pixels(64, 16, (px, py) => {
    const u = (px + 0.5) / 32 - 1,
      full = (1 - u * u) ** 1.4;
    return [color, hump((py - 7.5) / 7, Math.max(0.02, full)) * full ** 0.3];
  });

/* -------------------------------------------------- loops of frames */

/** Which frame of a sheet a pixel is in, and where in it (0..1 each way). */
const inFrame = (x: number, y: number, w: number, h: number) => ({
  f: Math.floor(y / h) * COLUMNS + Math.floor(x / w),
  u: (x % w) / w,
  v: (y % h) / h,
});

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
export function height(u: number, v: number, t: number) {
  let h = 0;
  for (let i = 0; i < CROSSING.length; i++) {
    const [kx, ky, w, a] = CROSSING[i];
    const c = kx * u + ky * v - w * t + i * 0.37;
    h += a * SINE[((c - Math.floor(c)) * STEPS) & (STEPS - 1)];
  }
  return h / SUM;
}

/** The face of the water: crests lit, their backs dark, flat water clear.
 * `melt`: how much of it stands at a height 0..1 of a frame. */
const face = (
  name: "band-day" | "band-night",
  tone: Tone,
  melt: (v: number) => number,
) => {
  const { w, h, frames } = SHEETS[name];
  return relief(w * COLUMNS, h * (frames / COLUMNS), tone, (x, y) => {
    const { f, u, v } = inFrame(x, y, w, h),
      t = f / frames,
      up = height(u, v, t),
      // Up the wave's face, toward the far side: what it shows the sky.
      slope = height(u, v + 0.012, t) - height(u, v - 0.012, t),
      s = slope * 3.6,
      // The thin bright line where the lit face turns over.
      crest = hump(s - 0.62, 0.2) * smoothstep(0, 0.35, up);
    return (
      melt(v) *
      (s > 0
        ? smoothstep(0.42, 0.95, s) * 0.5 +
          smoothstep(0.1, 0.6, s) * 0.1 +
          crest * 0.22
        : -smoothstep(0.16, 0.9, -s) * 0.6)
    );
  });
};
const whole = () => 1;
/** The face as large as a band, brought down to its own flat size: shrunk,
 * its crests come out soft, where painted small they are hard and bright. */
const flatFace = () => {
  const { w, h, frames } = SHEETS["face-day"],
    from = SHEETS["band-day"],
    large = face("band-day", "day", whole),
    cv = document.createElement("canvas"),
    g = cv.getContext("2d")!;
  cv.width = w * COLUMNS;
  cv.height = h * (frames / COLUMNS);
  g.imageSmoothingQuality = "low";
  for (let i = 0; i < frames; i++) {
    const { column, row } = frameAt(i);
    g.drawImage(
      large,
      column * from.w,
      row * from.h,
      from.w,
      from.h,
      column * w,
      row * h,
      w,
      h,
    );
  }
  return cv;
};
const melting = (v: number) => Math.min(1, v / 0.3, (1 - v) / 0.3);

/** Light gathered by the swell into a net on the bottom (`mask`: how much
 * of it shows at a place of the picture, each 0..1). */
const net = (
  name: "net-rim" | "net-shore",
  across: number,
  mask: (u: number, v: number) => number,
) => {
  const { w, h, frames } = SHEETS[name];
  return pixels(w * COLUMNS, h * (frames / COLUMNS), (x, y) => {
    const { f, u, v } = inFrame(x, y, w, h),
      much = mask(u, v);
    return [
      TONES.day.net,
      much > 0.01
        ? much * caustic((u * across) % 1, (v * across) % 1, f / frames)
        : 0,
    ];
  });
};
/** Over the sand all round a pond, gone over the deep. */
const rim = (u: number, v: number) => {
  const r = Math.hypot(u * 2 - 1, v * 2 - 1);
  return smoothstep(0.62, 0.92, r) * (1 - smoothstep(0.97, 1, r));
};
/** Over the sand near your feet, fading up into the deep. */
const shore = (_: number, v: number) => smoothstep(0.05, 0.8, v);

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

/** How each piece is painted. */
export const PAINT: Record<SheetName, () => HTMLCanvasElement> = {
  "face-day": flatFace,
  "band-day": () => face("band-day", "day", melting),
  "band-night": () => face("band-night", "night", melting),
  "net-rim": () => net("net-rim", 2, rim),
  "net-shore": () => net("net-shore", 1, shore),
  "ring-day": () => ring("ring-day", "day"),
  "ring-night": () => ring("ring-day", "night"),
  "ringlet-day": () => ring("ringlet-day", "day"),
  "ringlet-night": () => ring("ringlet-day", "night"),
  "wake-day": () => wake("day"),
  "wake-night": () => wake("night"),
  "glint-sun": () => glint([255, 252, 236]),
  "glint-moon": () => glint([214, 226, 255]),
  "glint-lamp": () => glint([255, 184, 92]),
};
