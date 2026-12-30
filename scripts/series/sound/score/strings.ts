/** The string players: plucked, and bowed short or long. */
import { envelope, filter, randomFrom, RATE, samples, sound } from "../dsp";
import { hertz, type Note } from "./notes";
import { sawtooth } from "./sawtooth";

/** How a pluck rings: for how long at most, and how much of its edge it has. */
interface Pluck {
  rings: number;
  bright: number;
}
/** A finger on a long string: its own noise goes round in it and dulls. */
export function plucked(
  { high, for: lasts, loud = 1 }: Note,
  { rings, bright }: Pluck,
  seed: number,
) {
  const hz = hertz(high),
    random = randomFrom(seed),
    /** The dulling in the loop holds the wave back by half a sample. */
    round = RATE / hz - 0.5,
    between = Math.ceil(round) - round;
  const line = new Float32Array(Math.ceil(round)),
    soft = filter("low", 700 + 3200 * bright);
  let mean = 0;
  for (let i = 0; i < line.length; i++) {
    line[i] = soft.run(random() * 2 - 1);
    mean += line[i] / line.length;
  }
  let power = 0;
  for (let i = 0; i < line.length; i++) {
    line[i] -= mean;
    power += line[i] ** 2 / line.length;
  }
  const kept = Math.exp(-3 / (hz * rings)),
    wood = filter("band", 190, 1.1),
    seconds = Math.min(lasts, rings) + 0.09,
    gain = (0.3 * loud) / Math.sqrt(power);
  let first = 0,
    before = 0;
  return sound(seconds, (t) => {
    const a = line[first],
      b = line[(first + 1) % line.length],
      out = a + (b - a) * between;
    line[first] = kept * 0.5 * (out + before);
    before = out;
    first = (first + 1) % line.length;
    return (
      gain * (out + 0.7 * wood.run(out)) * envelope(t, seconds, 0.003, 0.08)
    );
  });
}

/** How a section bows. */
interface Bowing {
  /** Seconds to its full loudness, and to let go. */
  in: number;
  out: number;
  /** How far its edge opens, in Hz. */
  opens: number;
  /** It starts with a bite and falls back to this much of it. */
  stays: number;
}
export const SHORT: Bowing = { in: 0.012, out: 0.07, opens: 2600, stays: 0.45 };
export const LONG: Bowing = { in: 0.09, out: 0.16, opens: 3000, stays: 1 };
/** How far the four of a section are out of tune with each other, in cents. */
const SECTION = [-7, -2, 3, 8] as const;
/** Four players on one note. */
export function bowed(
  { high, for: lasts, loud = 1, slides = high }: Note,
  { in: comes, out: goes, opens, stays }: Bowing,
  seed: number,
) {
  const random = randomFrom(seed),
    seconds = lasts + goes,
    players = SECTION.map((cents) => ({
      saw: sawtooth(random()),
      off: 2 ** (cents / 1200),
      shakes: 5 + random(),
      first: random() * 6,
    })),
    edge = filter("low", opens, 0.6),
    body = [filter("band", 280, 1.4), filter("band", 480, 1.6)];
  return sound(seconds, (t) => {
    const now = hertz(high + (slides - high) * Math.min(1, t / lasts)),
      vibrato = 0.004 * Math.min(1, t / 0.35);
    const all = players.reduce(
        (sum, { saw, off, shakes, first }) =>
          sum +
          saw(now * off * (1 + vibrato * Math.sin(first + 6.283 * shakes * t))),
        0,
      ),
      string = edge.run(all);
    return (
      0.13 *
      loud *
      (string + 0.5 * body.reduce((sum, it) => sum + it.run(string), 0)) *
      (stays + (1 - stays) * Math.exp(-t / 0.06)) *
      envelope(t, seconds, comes, goes)
    );
  });
}
/** So many seconds of a note are one stroke of a tremolo. */
const STROKE = 0.062;
/** One held note as many small strokes, from so loud to so loud. */
export function trembled(note: Note, from: number, to: number, seed: number) {
  const { for: lasts } = note,
    held = bowed(note, LONG, seed),
    size = samples(STROKE);
  return held.map((v, i) => {
    const k = Math.min(1, i / samples(lasts)),
      stroke = 2 * Math.PI * ((i % size) / size);
    return v * (from + (to - from) * k) * (0.55 + 0.45 * Math.cos(stroke));
  });
}
