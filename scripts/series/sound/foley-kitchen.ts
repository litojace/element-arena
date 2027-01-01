/**
 * The kitchen's sounds: those that are recorded (kitchen-cuts.ts), and small
 * ones made here of wood, flour, paper, fire and air. How loud each is beside a
 * voice is said where it is used.
 */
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
  type Mode,
} from "./dsp";
import type { Makers } from "./foley";
import { pop, sings } from "./foley-comic";
import { creak } from "./foley-door";
import { boxSlides, cutSounds } from "./kitchen-cuts";

const noise = (seed: number) => {
  const random = randomFrom(seed);
  return () => random() * 2 - 1;
};
/** One thing hit, once. */
export const hit = (seconds: number, modes: readonly Mode[], bends = 0) =>
  sound(
    seconds,
    (t) =>
      struck(t, modes, bends) *
      Math.min(1, t / 0.001) *
      envelope(t, seconds, 0.0005, seconds * 0.4),
  );
/** The same thing again and again, each time a little otherwise. */
export function row(
  seconds: number,
  every: number,
  one: (n: number) => Float32Array,
  loud: (k: number) => number = () => 1,
) {
  const out = silence(seconds + 0.2);
  for (let n = 0; n * every < seconds - 1e-6; n++)
    laidOver(out, one(n), n * every, loud((n * every) / seconds));
  return out;
}

export const tick = (hz: number) =>
  hit(0.12, [
    { hz, dies: 0.016, loud: 0.5 },
    { hz: hz * 2.3, dies: 0.008, loud: 0.25 },
  ]);
/** A string on wood, plucked with a claw: tiptoe. */
const pluck = (n: number) =>
  hit(0.3, [
    { hz: [392, 330, 440, 349][n % 4], dies: 0.06, loud: 0.5 },
    { hz: [392, 330, 440, 349][n % 4] * 2.01, dies: 0.03, loud: 0.22 },
  ]);
export const ting = (hz: number) =>
  hit(0.6, [
    { hz, dies: 0.16, loud: 0.4 },
    { hz: hz * 2.76, dies: 0.05, loud: 0.12 },
  ]);
/** Rubber that sticks for an instant. */
const squeak = (seconds: number) =>
  sings(
    seconds,
    (t) => 780 + 420 * Math.sin((Math.PI * t) / seconds),
    (t) => 0.4 * envelope(t, seconds, 0.015, 0.06),
    0.4,
  );
/** A slide whistle, all the way down. */
const slideDown = (seconds: number, from = 920, to = 300) =>
  sings(
    seconds,
    (t) => from * (to / from) ** (t / seconds) * (1 + 0.012 * Math.sin(38 * t)),
    (t) => 0.4 * envelope(t, seconds, 0.03, 0.12),
    0.12,
  );
export const pat = (seed: number) => {
  const n = noise(seed),
    fur = filter("band", 700, 0.8);
  return sound(
    0.14,
    (t) => fur.run(n()) * Math.exp(-t / 0.022) * Math.min(1, t / 0.002),
  );
};
/** A soft cloud let out at once. */
const puff = (seconds: number, seed: number) => {
  const n = noise(seed),
    air = filter("band", 1100, 0.5);
  return sound(
    seconds,
    (t) => air.run(n()) * envelope(t, seconds, 0.02, seconds * 0.85),
  );
};
/** A soft paw that lands on marble: a low, round pat with no click in it.
 *  `seed`: another pitch each time. */
const softPaw = (seed: number) => {
  const random = randomFrom(Math.round(seed * 1000) + 11),
    hz = 150 + 70 * random(),
    pads = filter("low", 520 + 260 * random()),
    n = noise(Math.round(seed * 1000) + 12);
  return sound(
    0.2,
    (t) =>
      (0.55 *
        Math.sin(2 * Math.PI * (hz * t - 90 * t * t)) *
        Math.exp(-t / 0.034) +
        1.5 * pads.run(n()) * Math.exp(-t / 0.028)) *
      Math.min(1, t / 0.007) *
      envelope(t, 0.2, 0.007, 0.08),
  );
};
/** Heels through flour: a dry furrow, a little uneven. */
const plow = (seconds: number, at: number) =>
  breeze(
    seconds,
    1500,
    0.5,
    201,
    (t) =>
      (0.7 + 0.3 * Math.sin((t + at) * 23)) * envelope(t, seconds, 0.05, 0.1),
  );
const flourFalls = (seconds: number) =>
  breeze(seconds, 3400, 0.6, 202, (t) =>
    envelope(t, seconds, 0.04, seconds * 0.8),
  );
/** The box put down on marble: wood, hollow, and a hard edge under it. */
const boxDown = () => {
  const out = hit(
    0.4,
    [
      { hz: 142, dies: 0.09, loud: 0.6 },
      { hz: 268, dies: 0.06, loud: 0.45 },
      { hz: 590, dies: 0.03, loud: 0.28 },
      { hz: 1340, dies: 0.012, loud: 0.16 },
    ],
    0.1,
  );
  laidOver(out, tick(610), 0.055, 0.35);
  return out;
};
/** Somebody comes down on the bench, and the marble hums. */
const benchHums = () => {
  const out = hit(0.9, [
    { hz: 208, dies: 0.2, loud: 0.5 },
    { hz: 417, dies: 0.16, loud: 0.26 },
    { hz: 836, dies: 0.07, loud: 0.12 },
  ]);
  laidOver(out, pat(203), 0, 1.4);
  return out;
};
/** Thick paper gripped or dropped. */
function paper(seconds: number, seed: number) {
  const random = randomFrom(seed),
    dry = filter("band", 2300, 0.8);
  let fold = 0;
  return sound(seconds, (t) => {
    if (random() < 130 / RATE) fold = random();
    fold *= 0.992;
    return (
      dry.run((random() * 2 - 1) * fold) *
      envelope(t, seconds, 0.01, seconds * 0.6)
    );
  });
}
const bagDrops = () => {
  const out = silence(0.5);
  laidOver(out, paper(0.36, 204), 0);
  laidOver(out, pat(205), 0.015, 1.3);
  // The chestnuts in it knock together.
  [0.03, 0.06, 0.1].forEach((at, i) =>
    laidOver(out, tick(520 + 90 * i), at, 0.35),
  );
  return out;
};
/** A nut rolls over marble, slower and slower, and lies still. */
function nutRolls(seconds: number) {
  const out = silence(seconds + 0.2);
  for (let at = 0, n = 0; at < seconds; n++) {
    const k = at / seconds;
    laidOver(out, tick(700 + 60 * (n % 3)), at, 0.7 * (1 - 0.7 * k));
    at += 0.045 + 0.13 * k * k;
  }
  return out;
}
/** Static gathers, and goes. */
function spark(seconds: number) {
  const leaves = seconds * 0.38,
    n = noise(206),
    spit = filter("high", 2200);
  const gathers = sound(seconds, (t) =>
    t > leaves
      ? 0
      : spit.run(n()) *
        (t / leaves) ** 2 *
        0.35 *
        (0.5 + 0.5 * Math.sign(Math.sin(2 * Math.PI * 70 * t))),
  );
  laidOver(gathers, whoosh(seconds - leaves, 2600, 900, 207), leaves, 0.9);
  laidOver(
    gathers,
    sings(
      seconds - leaves,
      (t) => 1300 - 900 * (t / (seconds - leaves)),
      (t) => 0.22 * envelope(t, seconds - leaves, 0.01, 0.1),
    ),
    leaves,
  );
  return gathers;
}
/** Current that gathers in a ball: a hum that climbs, and a fine crackle. */
function orbHums(seconds: number) {
  const n = noise(220),
    random = randomFrom(221),
    spit = filter("high", 2600);
  let turn = 0,
    crack = 0;
  return sound(seconds, (t) => {
    const k = t / seconds,
      hz = 190 * 2 ** (1.5 * k * k);
    turn += (2 * Math.PI * hz) / RATE;
    if (random() < (14 + 50 * k) / RATE) crack = 0.5 + 0.5 * random();
    crack *= 0.996;
    return (
      ((Math.sin(turn) +
        0.5 * Math.sin(2 * turn + 0.3) +
        0.3 * Math.sin(3 * turn)) *
        0.2 *
        (0.85 + 0.15 * Math.sin(2 * Math.PI * (7 + 9 * k) * t)) +
        spit.run(n() * crack) * 0.3) *
      (0.25 + 0.75 * k) *
      envelope(t, seconds, 0.12, 0.05)
    );
  });
}
/** The bolt goes by: bright, down from high, with sparks behind it. */
function boltFlies(seconds: number) {
  const out = whoosh(seconds, 3000, 1000, 222);
  laidOver(
    out,
    sings(
      seconds,
      (t) => 1500 * (520 / 1500) ** (t / seconds),
      (t) => 0.3 * envelope(t, seconds, 0.012, seconds * 0.5),
      0.2,
    ),
    0,
  );
  return out;
}
/** It strikes cloth: a short bright snap, and current that dies away in it. */
function zap() {
  const n = noise(223),
    bright = filter("band", 2300, 0.7);
  return sound(0.34, (t) => {
    const buzz = 0.5 + 0.5 * Math.sin(2 * Math.PI * 96 * t) ** 3;
    return (
      bright.run(n()) *
      (0.9 * Math.exp(-t / 0.018) + 0.32 * buzz * Math.exp(-t / 0.09)) *
      envelope(t, 0.34, 0.003, 0.1)
    );
  });
}
/** Fire that swells: a soft roar with a flutter in it. */
const roar = (seconds: number, rises: number) =>
  breeze(
    seconds,
    430,
    0.4,
    208,
    (t) =>
      (0.8 + 0.2 * Math.sin(2 * Math.PI * (9 + 2 * Math.sin(t * 5)) * t)) *
      envelope(t, seconds, seconds * rises, seconds * (1 - rises) * 0.8),
  );
/** A flame that all but goes out, and catches itself. */
const gutters = (seconds: number) =>
  breeze(
    seconds,
    620,
    0.6,
    209,
    (t) =>
      Math.max(0, Math.sin(2 * Math.PI * 2.1 * t + 2 * Math.sin(3.1 * t))) **
        2 *
      envelope(t, seconds, 0.2, 0.6),
  );
/** Something burning goes by: it comes, and it is past. */
const fireFlies = (seconds: number) => {
  const out = whoosh(seconds, 1500, 480, 210);
  laidOver(out, roar(seconds, 0.45), 0, 0.8);
  return out;
};
const sniff = (seconds: number) =>
  breeze(
    seconds,
    1900,
    1.1,
    211,
    (t) => (t / seconds) ** 1.5 * envelope(t, seconds, 0.03, 0.05),
  );
/** Wood into wood: a point that stays there and quivers. */
const thunk = () => {
  const out = hit(0.5, [
    { hz: 236, dies: 0.05, loud: 0.6 },
    { hz: 498, dies: 0.03, loud: 0.4 },
    { hz: 1120, dies: 0.012, loud: 0.2 },
  ]);
  laidOver(
    out,
    sound(
      0.42,
      (t) =>
        Math.sin(2 * Math.PI * 310 * t) *
        Math.exp(-t / 0.1) *
        (0.5 + 0.5 * Math.cos(2 * Math.PI * 24 * t)) *
        0.3,
    ),
    0.02,
  );
  return out;
};
/** Iron that shrinks: a dry tick now and then, never at a beat. */
/** One of them, `higher` from 0 to 1. */
const ironTick = (higher: number) =>
  hit(0.14, [
    { hz: 1760 + 500 * higher, dies: 0.02, loud: 0.3 },
    { hz: 3100, dies: 0.01, loud: 0.14 },
  ]);
function ironTicks(seconds: number) {
  const out = silence(seconds),
    random = randomFrom(212);
  for (let at = 0.25; at < seconds - 0.15; at += 0.35 + 0.75 * random())
    laidOver(out, ironTick(random()), at, 0.5 + 0.5 * random());
  return out;
}
/** A lamp comes back: a tick, and its hum with it. */
const bulbOn = () => {
  const out = sound(
    0.6,
    (t) =>
      (Math.sin(2 * Math.PI * LAMPS_HZ * t) +
        0.5 * Math.sin(4 * Math.PI * LAMPS_HZ * t)) *
      0.12 *
      envelope(t, 0.6, 0.09, 0.4),
  );
  laidOver(out, tick(1900), 0, 0.5);
  return out;
};
/** The lamps' hum is the tune's last note. */
const LAMPS_HZ = 261.6;
const lampHum = (seconds: number) =>
  sound(seconds, (t) => {
    const w = 2 * Math.PI * LAMPS_HZ * t;
    return (
      (Math.sin(w) + 0.45 * Math.sin(2 * w + 0.4) + 0.2 * Math.sin(3 * w)) *
      0.1 *
      (1 + 0.08 * Math.sin(2 * Math.PI * 0.7 * t))
    );
  });
const rustle = (seconds: number) =>
  breeze(seconds, 1300, 0.5, 213, (t) => envelope(t, seconds, 0.1, 0.2));

export const kitchenSounds: Makers = {
  ...cutSounds,
  "box-slides": (s) => boxSlides(s.for ?? 2, s.at, s.quick),
  "flour-plowed": (s) => plow(s.for ?? 2, s.at),
  "flour-falls": (s) => flourFalls(s.for ?? 1),
  puff: (s) => puff(s.for ?? 0.5, 214),
  "wood-ticks": (s) =>
    row(s.for ?? 0.1, s.every ?? 0.3, (n) => tick(660 + 70 * n)),
  "tiptoe-plucks": (s) => row(s.for ?? 1, s.every ?? 0.4, pluck),
  "knees-knock": (s) =>
    row(s.for ?? 1, s.every ?? 0.11, (n) => tick(430 + 60 * (n % 2))),
  ting: () => ting(1180),
  "star-eyes": () => {
    const out = silence(0.8);
    laidOver(out, ting(1180), 0);
    laidOver(out, ting(1480), 0.11);
    return out;
  },
  squeak: (s) => squeak(s.for ?? 0.16),
  "slide-down": (s) => slideDown(s.for ?? 0.6),
  swish: (s) => whoosh(s.for ?? 0.26, 700, 2100, 215),
  pats: (s) => row(s.for ?? 0.1, s.every ?? 0.3, (n) => pat(216 + n)),
  "box-down": boxDown,
  "bench-hums": benchHums,
  "slow-creak": (s) =>
    creak(
      s.for ?? 0.6,
      (k) => 16 + 26 * Math.sin(Math.PI * k),
      [
        { hz: 330, dies: 0.016, loud: 0.42 },
        { hz: 640, dies: 0.012, loud: 0.3 },
        { hz: 1080, dies: 0.007, loud: 0.16 },
      ],
      217,
    ),
  "paper-bag": (s) => paper(s.for ?? 0.4, 218),
  "bag-drops": bagDrops,
  "nut-rolls": (s) => nutRolls(s.for ?? 0.9),
  "soft-paw": (s) => softPaw(s.at),
  "orb-hums": (s) => orbHums(s.for ?? 1),
  "bolt-flies": (s) => boltFlies(s.for ?? 0.4),
  zap,
  spark: (s) => spark(s.for ?? 0.5),
  "fire-swells": (s) => roar(s.for ?? 1, 0.4),
  "flame-gutters": (s) => gutters(s.for ?? 2),
  "fire-flies": (s) => fireFlies(s.for ?? 1),
  sniff: (s) => sniff(s.for ?? 0.35),
  thunk,
  "tiny-pop": () => pop(620),
  plop: () => {
    const out = pop(330);
    laidOver(out, pat(219), 0, 0.6);
    return out;
  },
  "iron-tick": () => ironTick(0.4),
  "iron-ticks": (s) => ironTicks(s.for ?? 2),
  "bulb-on": bulbOn,
  "lamp-hum": (s) => lampHum(s.for ?? 2),
  rustle: (s) => rustle(s.for ?? 0.4),
};
