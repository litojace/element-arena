/** The road by day: feet, a brook, static, and a very slow fall. */
import { breeze, whoosh } from "./air";
import {
  envelope,
  filter,
  laidOver,
  randomFrom,
  RATE,
  silence,
  sound,
  struck,
} from "./dsp";
import type { Makers } from "./foley";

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
    laidOver(out, pat(70 + n, 0.7), at, n % 2 ? 0.8 : 0.95);
  return out;
}
/** The same foot on planks: they are hollow under it, and one of them creaks a
 *  little as the weight goes on. */
function plankStep() {
  const out = sound(0.5, (t) =>
    struck(
      t,
      [
        { hz: 104, dies: 0.09, loud: 0.5 },
        { hz: 196, dies: 0.06, loud: 0.34 },
        { hz: 371, dies: 0.035, loud: 0.2 },
      ],
      0.1,
    ),
  );
  laidOver(out, pat(80, 0.8), 0, 0.8);
  const random = randomFrom(88),
    wood = filter("band", 620, 9);
  let slips = 0;
  const creak = sound(0.34, (t, i) => {
    if (i % 32 === 0) wood.tune(560 + 260 * t, 9);
    // It sticks and slips, over and over.
    slips += (46 + 30 * t) / RATE;
    const tick = slips % 1 < 0.06 ? random() : 0;
    return wood.run(tick) * envelope(t, 0.34, 0.08, 0.16);
  });
  laidOver(out, creak, 0.1, 0.5);
  return out;
}
/** Shallow water over stones: many small bubbles, none at a beat, over the
 *  soft air of it. */
function brook(seconds: number) {
  const random = randomFrom(131),
    out = breeze(
      seconds,
      900,
      0.5,
      132,
      (t) => 0.05 + 0.01 * Math.sin(t * 1.3),
    );
  for (let at = 0; at < seconds; at += 0.012 + random() * 0.07) {
    const hz = 380 + 1500 * random() ** 1.7,
      lasts = 0.03 + 0.05 * random();
    let turns = 0;
    const bubble = sound(lasts, (t) => {
      turns += (hz * (1 + (0.35 * t) / lasts)) / RATE;
      return (
        Math.sin(2 * Math.PI * turns) * envelope(t, lasts, 0.004, lasts * 0.7)
      );
    });
    laidOver(out, bubble, at, 0.02 + 0.07 * random() ** 2);
  }
  return out;
}
/** Next to nothing, out of doors: so that a hush is no hole. */
const traceOfAir = (seconds: number) =>
  breeze(seconds, 800, 0.5, 141, (t) => 0.05 + 0.008 * Math.sin(t * 0.9));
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
  laidOver(out, whoosh(0.22, 1800, 900, 84), 0.01, 0.25);
  return out;
};
export const roadSounds: Makers = {
  glide: (s) => glide(s.for ?? 2),
  steps: (s) => steps(s.for ?? 1, s.every),
  "slow-step": () => pat(80, 1.5),
  "plank-step": plankStep,
  brook: (s) => brook(s.for ?? 3),
  "trace-of-air": (s) => traceOfAir(s.for ?? 3),
  bubble: (s) => bubble(s.for ?? 2),
  "soft-thud": softThud,
};
