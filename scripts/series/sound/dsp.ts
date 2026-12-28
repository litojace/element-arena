/** The few tools every sound here is made with. All mono, at one rate. */
export const RATE = 48_000;
export const samples = (seconds: number) => Math.round(seconds * RATE);
export const silence = (seconds: number) => new Float32Array(samples(seconds));
export const semitones = (n: number) => 2 ** (n / 12);
export const fromDb = (db: number) => 10 ** (db / 20);
export const toDb = (k: number) => 20 * Math.log10(k + 1e-9);

/** Noise that is the same in every take. */
export function randomFrom(seed: number) {
  let s = (seed * 48271 + 11) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

type Kind = "low" | "high" | "band";
/** A second-order filter (the RBJ cookbook's), which can be retuned. */
export function filter(kind: Kind, hz: number, q = 0.707) {
  let b0 = 0,
    b1 = 0,
    b2 = 0,
    a1 = 0,
    a2 = 0;
  let x1 = 0,
    x2 = 0,
    y1 = 0,
    y2 = 0;
  const tune = (hz: number, q: number) => {
    const w = (2 * Math.PI * Math.min(hz, RATE * 0.45)) / RATE,
      cos = Math.cos(w),
      alpha = Math.sin(w) / (2 * q),
      a0 = 1 + alpha;
    if (kind === "band") [b0, b1, b2] = [alpha / a0, 0, -alpha / a0];
    else {
      const edge = kind === "low" ? 1 - cos : 1 + cos;
      b0 = b2 = edge / 2 / a0;
      b1 = ((kind === "low" ? 1 : -1) * edge) / a0;
    }
    a1 = (-2 * cos) / a0;
    a2 = (1 - alpha) / a0;
  };
  tune(hz, q);
  return {
    tune,
    run(x: number) {
      const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      return y;
    },
  };
}

/** Rises over `attack`, falls over `release` before `length` (seconds). */
export const envelope = (
  t: number,
  length: number,
  attack: number,
  release: number,
) => {
  if (t < 0 || t > length) return 0;
  const up = Math.min(1, t / attack),
    down = Math.min(1, (length - t) / release);
  const soft = (k: number) => 0.5 - 0.5 * Math.cos(Math.PI * k);
  return soft(up) * soft(down);
};
/** Fills a sound of `seconds` from its value at each moment. */
export function sound(seconds: number, at: (t: number, i: number) => number) {
  const out = silence(seconds);
  for (let i = 0; i < out.length; i++) out[i] = at(i / RATE, i);
  return out;
}
/** `piece` laid over `out` from `at` on, as loud as `loud`. */
export function laidOver(
  out: Float32Array,
  piece: Float32Array,
  at: number,
  loud = 1,
) {
  const from = samples(at);
  for (let i = 0; i < piece.length && from + i < out.length; i++)
    out[from + i] += piece[i] * loud;
}
/** Struck wood or metal: a few tones that ring and die, each at its own pace. */
export interface Mode {
  hz: number;
  /** Seconds to fall to a third. */
  dies: number;
  loud: number;
}
export const struck = (t: number, modes: readonly Mode[], bends = 0) =>
  t < 0
    ? 0
    : modes.reduce(
        (sum, m) =>
          sum +
          m.loud *
            Math.exp(-t / m.dies) *
            Math.sin(
              2 *
                Math.PI *
                m.hz *
                (t + bends * 0.03 * (1 - Math.exp(-t / 0.03))),
            ),
        0,
      );
