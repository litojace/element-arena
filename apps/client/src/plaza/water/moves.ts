/**
 * How the water's pieces move (water-art.ts paints them): ripples that
 * rise, travel a little and sink, each somewhere new; rings that spread and
 * die; the wake behind what swims. Every scene draws them through here.
 */
import { fadeInOut, riseThenThin } from "../../animation/fade-curves";
import { hash } from "./swell";
import {
  RIPPLE,
  RIPPLES,
  WAKE,
  ring,
  ripple,
  wake,
  type Tone,
} from "./water-art";

type G = CanvasRenderingContext2D;

/** The ways ripples travel: crossing, never one row at one speed. */
const HEADINGS = [-0.16, 0.2, Math.PI - 0.1, 0.04, Math.PI + 0.22];

/** One ripple of a field this moment. */
export interface Ripple {
  /** Its own numbers in 0..1, new each time it rises: where it is. */
  a: number;
  b: number;
  /** How high it stands: 0 under .. 1 at its fullest. */
  up: number;
  /** How far along its way it is, in ripple widths. */
  sx: number;
  sy: number;
  /** 0.7 .. 1.3. */
  size: number;
  kind: number;
  tilt: number;
}
const one: Ripple = {
  a: 0,
  b: 0,
  up: 0,
  sx: 0,
  sy: 0,
  size: 1,
  kind: 0,
  tilt: 0,
};
/** Ripple `i` of a field at `time`: between two lives it is under water, so
 * its new place never shows as a jump. (The same object each call.) */
export function rippleAt(i: number, time: number, calm: boolean): Ripple {
  const every = 4.2 + hash(i, 1) * 3.4,
    t = time / every + hash(i, 2),
    life = Math.floor(t),
    k = t - life,
    way = HEADINGS[Math.floor(hash(i, life + 3) * HEADINGS.length)],
    go = calm ? 0 : (k - 0.5) * (0.35 + hash(life, i) * 0.3);
  one.a = hash(i * 2, life);
  one.b = hash(i * 2 + 1, life + 7);
  one.up = fadeInOut(k, 0.42, 0.5);
  one.sx = Math.cos(way) * go;
  one.sy = Math.sin(way) * go;
  one.size = 0.7 + hash(i, life + 11) * 0.6;
  one.kind = (i + life) % RIPPLES;
  one.tilt = Math.sin(way) * Math.cos(way) * 0.5;
  return one;
}

/** Draw a ripple `wide` px across, `tall` px high at its fullest. */
export function drawRipple(
  g: G,
  r: Ripple,
  tone: Tone,
  x: number,
  y: number,
  wide: number,
  tall: number,
) {
  const h = tall * (0.55 + 0.45 * r.up);
  g.save();
  g.translate(x, y);
  g.rotate(r.tilt * Math.min(1, (tall / wide) * 3));
  g.drawImage(ripple(r.kind, tone), -wide / 2, -h / 2, wide, h);
  g.restore();
}
/** A ripple's height for its width, before a scene flattens it. */
export const RIPPLE_SHAPE = RIPPLE.h / RIPPLE.w;

/**
 * Rings spreading from something in the water, `k` 0..1 through their life:
 * quick at first, then slower, thinning until they are gone.
 */
export function drawRings(
  g: G,
  tone: Tone,
  x: number,
  y: number,
  from: number,
  to: number,
  flat: number,
  k: number,
  strong = 1,
) {
  if (k <= 0 || k >= 1) return;
  const out = 1 - (1 - k) ** 1.8,
    r = from + (to - from) * out,
    a0 = g.globalAlpha;
  g.globalAlpha = Math.min(1, a0 * strong * riseThenThin(k, 0.12) ** 0.85);
  g.drawImage(ring(tone), x - r, y - r * flat, r * 2, r * 2 * flat);
  g.globalAlpha = a0;
}

/** The wake behind what swims from (x, y) toward `angle`, seen flattened. */
export function drawWake(
  g: G,
  tone: Tone,
  x: number,
  y: number,
  angle: number,
  long: number,
  flat: number,
  strong = 1,
) {
  const a0 = g.globalAlpha,
    wide = (long * WAKE.h) / WAKE.w;
  g.save();
  g.globalAlpha = a0 * strong;
  g.translate(x, y);
  g.scale(1, flat);
  g.rotate(angle);
  g.drawImage(wake(tone), -long, -wide / 2, long, wide);
  g.restore();
}
