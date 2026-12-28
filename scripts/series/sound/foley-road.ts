/** The road by day: birds, feet, static, and a very slow fall. */
import { breeze, whoosh } from "./air";
import {
  envelope,
  filter,
  randomFrom,
  RATE,
  samples,
  silence,
  sound,
  struck,
} from "./dsp";
import type { Makers } from "./foley";

/** `piece` laid over `out` from `at` on, as loud as `loud`. */
function add(out: Float32Array, piece: Float32Array, at: number, loud = 1) {
  const from = samples(at);
  for (let i = 0; i < piece.length && from + i < out.length; i++)
    out[from + i] += piece[i] * loud;
}
/** One bird's note: up, or up and over. */
const chirp = (hz: number, bends: number, seconds: number) => {
  let turns = 0;
  return sound(seconds, (t) => {
    turns += (hz * (1 + bends * Math.sin((Math.PI * t) / seconds))) / RATE;
    return Math.sin(2 * Math.PI * turns) * envelope(t, seconds, 0.02, 0.05);
  });
};
function birds(seconds: number) {
  const out = silence(seconds),
    random = randomFrom(61);
  for (let at = 0.4; at < seconds; at += 1.1 + random() * 2.4) {
    const hz = 2500 + random() * 1500,
      far = 0.02 + random() * 0.045;
    const notes = 2 + Math.floor(random() * 3);
    for (let n = 0; n < notes; n++)
      add(
        out,
        chirp(hz * (1 + 0.09 * (n % 2)), 0.05 + random() * 0.16, 0.09),
        at + n * 0.15,
        far,
      );
  }
  add(
    out,
    breeze(seconds, 700, 0.6, 62, (t) => 0.025 * (1 + 0.4 * Math.sin(t))),
    0,
  );
  return out;
}
/** Static that runs along the ground. */
function glide(seconds: number) {
  const random = randomFrom(63);
  const spit = filter("high", 2600),
    air = filter("band", 900, 0.9);
  let crack = 0;
  return sound(seconds, (t) => {
    if (random() < 30 / RATE) crack = 0.3 + random() * 0.6;
    crack *= 0.995;
    const n = random() * 2 - 1;
    return (
      (spit.run(n * crack) * 0.2 +
        air.run(n) * 0.1 * (0.8 + 0.2 * Math.sin(t * 9))) *
      envelope(t, seconds, 0.12, 0.08)
    );
  });
}
/** A soft foot on packed sand. */
function pat(seed: number, heavy: number) {
  const random = randomFrom(seed);
  const sand = filter("band", 1300, 0.7),
    sole = filter("low", 210);
  return sound(0.24, (t) => {
    const n = random() * 2 - 1;
    return (
      sole.run(n) * Math.exp(-t / 0.03) * 1.6 * heavy +
      sand.run(n) * Math.exp(-t / 0.035) * 0.3
    );
  });
}
/** Paws on the road, one `every` so often: as quick as the picture's. */
export const STEPS_EVERY = 0.186;
function steps(seconds: number, every = STEPS_EVERY) {
  const out = silence(seconds);
  for (let n = 0, at = 0.02; at < seconds; n++, at += every)
    add(out, pat(70 + n, 0.7), at, n % 2 ? 0.8 : 0.95);
  return out;
}
/** Heels over head: a toe on wood, a tumble, and a seat on the sand. */
function trip() {
  const out = silence(1.1);
  add(
    out,
    sound(0.2, (t) =>
      struck(t, [
        { hz: 210, dies: 0.05, loud: 0.5 },
        { hz: 460, dies: 0.02, loud: 0.25 },
      ]),
    ),
    0,
  );
  add(out, whoosh(0.55, 700, 1900, 71), 0.06, 0.4);
  add(out, pat(81, 1.4), 0.6, 1.2);
  add(out, pat(82, 1), 0.78, 0.6);
  return out;
}
/** Time gone thick: two warm notes a hair apart, sinking. */
function bubble(seconds: number) {
  let low = 0,
    high = 0;
  return sound(seconds, (t) => {
    const sinks = 2 ** ((-5 * t) / seconds / 12);
    low += (220 * sinks) / RATE;
    high += (331.6 * sinks) / RATE;
    const beats = 0.75 + 0.25 * Math.sin(2 * Math.PI * 1.6 * t);
    return (
      (Math.sin(2 * Math.PI * low) * 0.12 +
        Math.sin(2 * Math.PI * high) * 0.07 +
        Math.sin(4 * Math.PI * high) * 0.02) *
      beats *
      envelope(t, seconds, 0.2, 0.35)
    );
  });
}
const softThud = () => {
  const out = pat(83, 1.7);
  add(out, whoosh(0.22, 1800, 900, 84), 0.01, 0.25);
  return out;
};
export const roadSounds: Makers = {
  birds: (s) => birds(s.for ?? 5),
  glide: (s) => glide(s.for ?? 2),
  steps: (s) => steps(s.for ?? 1, s.every),
  "slow-step": () => pat(80, 1.5),
  trip,
  bubble: (s) => bubble(s.for ?? 2),
  "soft-thud": softThud,
};
