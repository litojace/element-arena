/**
 * A cloud as a background painter's soft brush leaves it: a few large swells
 * on a flat, hazy base, fused into one flowing outline. How thick it is at a
 * place decides how its edge feathers into the sky and how far the sun gets
 * into it. (The way of the boss posters' clouds, for a 2D canvas.)
 */
import {
  clamp01,
  hash01,
  mix,
  type RGB,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { newCanvas } from "../engine/paint";

/** Across and up from the middle of its base, half its width, half its height:
 *  as shares of the cloud's own size. */
export type Swell = readonly [
  x: number,
  up: number,
  wide: number,
  tall: number,
];
export interface CloudTones {
  lit: RGB;
  glow: RGB;
  shade: RGB;
  deep: RGB;
}
export interface Cloud {
  /** The middle of its base, and how many pixels its size is. */
  x: number;
  y: number;
  size: number;
  swells: readonly Swell[];
  seed: number;
  tones: CloudTones;
  /** The way to the light: across, and up. */
  sun: readonly [x: number, up: number];
}

const smooth = (from: number, to: number, x: number) => {
  const k = clamp01((x - from) / (to - from));
  return k * k * (3 - 2 * k);
};
/** Gradient noise, smooth in every direction: about -1 to 1. */
function flow(x: number, y: number) {
  const ix = Math.floor(x),
    iy = Math.floor(y),
    fx = x - ix,
    fy = y - iy;
  const bends = (f: number) => f * f * f * (f * (f * 6 - 15) + 10);
  const corner = (cx: number, cy: number) => {
    const turn = 2 * Math.PI * hash01(ix + cx, iy + cy);
    return Math.cos(turn) * (fx - cx) + Math.sin(turn) * (fy - cy);
  };
  const u = bends(fx),
    top = corner(0, 0) * (1 - u) + corner(1, 0) * u,
    low = corner(0, 1) * (1 - u) + corner(1, 1) * u;
  return 1.5 * (top + (low - top) * bends(fy));
}
/** Soft round folds, large ones carrying smaller. */
function folds(x: number, y: number) {
  let sum = 0,
    much = 0.54;
  for (let k = 0; k < 3; k++) {
    const n = flow(x, y);
    sum += much * (Math.sqrt(n * n + 0.012) * 1.7 - 0.45);
    [x, y] = [1.62 * x - 1.18 * y + 7.3, 1.18 * x + 1.62 * y + 7.3];
    much *= 0.47;
  }
  return sum;
}
/** How thick it is there, in its own size: over 0 inside it. */
function thickness({ swells, seed }: Cloud) {
  return (x: number, up: number) => {
    const at = x + seed;
    const bentX = x + 0.03 * flow(at * 5, up * 5),
      bentUp = up + 0.03 * flow(at * 5 + 31, up * 5);
    let thick = -1;
    for (const [sx, sy, wide, tall] of swells) {
      const own =
        (1 - Math.hypot((bentX - sx) / wide, (bentUp - sy) / tall)) *
        Math.min(wide, tall);
      // Fused: no seam where one swell meets the next.
      const h = clamp01(0.5 + (0.5 * (own - thick)) / 0.07);
      thick += (own - thick) * h + 0.07 * h * (1 - h);
    }
    // Its base is flat, a little ragged.
    thick = Math.min(thick, (up + 0.014 * flow(at * 9, up * 20)) * 0.8);
    return thick + 0.04 * folds(at * 7, up * 7) * smooth(-0.02, 0.06, thick);
  };
}
/** Four tones, each running softly into the next. */
function toneAt(key: number, { lit, glow, shade, deep }: CloudTones): RGB {
  const low = mix(deep, shade, smooth(0, 0.36, key)),
    mid = mix(low, glow, smooth(0.28, 0.62, key));
  return mix(mid, lit, smooth(0.52, 0.92, key));
}

/** Picture pixels per pixel worked out: it is soft, nobody sees the step. */
const STEP = 2;
const SUN_STEPS = 6;

export function paintSoftCloud(c: CanvasRenderingContext2D, cloud: Cloud) {
  const { size, swells, tones, sun } = cloud;
  const margin = 0.08,
    left = Math.min(...swells.map(([x, , wide]) => x - wide)) - margin,
    right = Math.max(...swells.map(([x, , wide]) => x + wide)) + margin,
    top = Math.max(...swells.map(([, up, , tall]) => up + tall)) + margin;
  const w = Math.ceil(((right - left) * size) / STEP),
    h = Math.ceil(((top + margin) * size) / STEP);
  const paper = newCanvas(w, h),
    pixels = paper.c.createImageData(w, h);
  const thick = thickness(cloud),
    long = Math.hypot(...sun);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = left + (i * STEP) / size,
        up = top - (j * STEP) / size,
        here = thick(x, up);
      if (here < -0.04) continue;
      // What the sun comes through: near folds first, then the whole mass.
      let through = 0;
      for (let k = 1; k <= SUN_STEPS; k++) {
        const far = 0.009 * 1.75 ** k;
        const next = thick(
          x + (sun[0] / long) * far,
          up + (sun[1] / long) * far,
        );
        through += Math.max(0, next - here * 0.6) / 1.36 ** k;
      }
      const open = Math.exp(-through * 9),
        high = clamp01(up / 0.36);
      const key =
        0.72 * open +
        0.3 * high +
        // Thin edges let the light through.
        0.16 * Math.exp(-Math.max(here, 0) * 50) * open;
      // Clear where it faces the light, lost in the haze at its foot.
      const crown = smooth(0.02, 0.16, up) * smooth(0.2, 0.75, open),
        feather = 0.075 - 0.052 * crown;
      const cover =
        smooth(-0.3 * feather, feather, here) * smooth(-0.01, 0.12, up);
      const [r, g, b] = toneAt(key, tones);
      pixels.data.set([r, g, b, 255 * cover], (j * w + i) * 4);
    }
  paper.c.putImageData(pixels, 0, 0);
  c.save();
  c.imageSmoothingQuality = "high";
  c.drawImage(
    paper.canvas,
    cloud.x + left * size,
    cloud.y - top * size,
    w * STEP,
    h * STEP,
  );
  c.restore();
}
