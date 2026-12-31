/**
 * The cartoon sounds: springs, whistles and pops, all made here. Round and
 * warm: nothing over about 1300 Hz sings. They belong to the jokes; where the
 * film is tense there are none.
 */
import { whoosh } from "./air";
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
import { creak } from "./foley-door";
import type { Makers } from "./foley";

/** A tone whose pitch moves: `hz` at each moment, a little octave for body.
 *  `turned` is how far its wave has come already, in whole turns. */
function sings(
  seconds: number,
  hz: (t: number) => number,
  loud: (t: number) => number,
  octave = 0.18,
  turned = 0,
) {
  let turns = turned;
  return sound(seconds, (t) => {
    turns += hz(t) / RATE;
    const w = 2 * Math.PI * turns;
    return (Math.sin(w) + octave * Math.sin(2 * w)) * loud(t);
  });
}
const glide = (from: number, to: number, k: number) => from * (to / from) ** k;
const eased = (k: number) => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};

/** A spring let go: it quivers, slower and slower, and dies. */
const boing = (hz: number, seconds: number) =>
  sings(
    seconds,
    (t) =>
      hz *
      (1 + 0.5 * (t / seconds)) *
      (1 +
        0.28 *
          Math.exp((-2.2 * t) / seconds) *
          Math.sin(2 * Math.PI * (15 * t - (5 * t * t) / seconds))),
    (t) =>
      0.5 * Math.exp((-3 * t) / seconds) * envelope(t, seconds, 0.004, 0.12),
    0.45,
  );
/** A soft cork: up in a blink, and gone. */
const pop = (hz: number) =>
  sings(
    0.12,
    (t) => hz * (1 + 9 * t),
    (t) => 0.55 * envelope(t, 0.12, 0.003, 0.1),
  );
/** Down behind something: a swoop, and a tap where it went. */
function duck() {
  const out = silence(0.62);
  laidOver(
    out,
    sings(
      0.46,
      (t) => glide(760, 230, eased(t / 0.46)),
      (t) => 0.4 * envelope(t, 0.46, 0.03, 0.12),
    ),
    0,
  );
  laidOver(out, pop(300), 0.47, 0.6);
  return out;
}
/** Straight up, as fast as it goes. */
function zip() {
  const out = whoosh(0.3, 700, 3000, 111).map((v) => v * 0.5);
  laidOver(
    out,
    sings(
      0.28,
      (t) => glide(320, 1250, (t / 0.28) ** 1.4),
      (t) => 0.3 * envelope(t, 0.28, 0.03, 0.05),
    ),
    0,
  );
  return out;
}
/** The pole it grabs: a long ruler let go at the table's edge. */
const twang = () =>
  sings(
    0.75,
    (t) => 196 + 26 * Math.exp(-t / 0.1),
    (t) =>
      0.55 *
      Math.exp(-t / 0.2) *
      (0.55 + 0.45 * Math.cos(2 * Math.PI * (17 * t + 6 * t * t))) *
      envelope(t, 0.75, 0.003, 0.2),
    0.6,
  );
/** Rolled into a ball in one go, and patted shut. */
function curl() {
  const out = silence(0.42);
  laidOver(out, whoosh(0.24, 500, 2300, 112), 0, 0.8);
  laidOver(
    out,
    sings(
      0.2,
      (t) => glide(330, 700, t / 0.2),
      (t) => 0.2 * envelope(t, 0.2, 0.05, 0.05),
    ),
    0,
  );
  laidOver(out, pop(210), 0.23, 0.75);
  return out;
}
/** Past a nose at full tilt: up as it comes, down as it goes. */
const zoom = () =>
  sings(
    0.75,
    (t) => glide(980, 360, eased((t - 0.18) / 0.4)),
    (t) => 0.34 * envelope(t, 0.75, 0.26, 0.42),
  );
/** The box shoots up past us, or down: a rush of air, loudest by the head that
 *  threw it and by the net that has it. */
const RUSHES_S = 0.42;
const rush = (from: number, to: number, seed: number, loudest: number) =>
  whoosh(RUSHES_S, from, to, seed).map((v, i) => {
    const off = Math.abs(i / RATE - loudest) / RUSHES_S;
    return v * 1.5 * (1 - 0.8 * eased(off));
  });
const rushUp = () => rush(420, 1900, 117, 0.08);
const rushDown = () => rush(1900, 480, 118, RUSHES_S - 0.04);
/** Something whirls round and round in the air. */
function whirl(seconds: number) {
  const air = whoosh(seconds, 650, 1500, 113);
  const turns = (t: number) => 0.5 - 0.5 * Math.cos(2 * Math.PI * 7 * t);
  const tone = sings(
    seconds,
    (t) => 420 + 210 * turns(t) + (160 * t) / seconds,
    (t) => 0.2 * (0.35 + 0.65 * turns(t)) * envelope(t, seconds, 0.06, 0.1),
  );
  return tone.map((v, i) => v + air[i] * (0.3 + 0.5 * turns(i / RATE)));
}
/** Down on a soft seat: a round drum, and the dust it raises. */
function bonk() {
  const random = randomFrom(114);
  const dust = filter("band", 850, 0.6);
  return sound(0.5, (t) => {
    const drum =
      struck(
        t,
        [
          { hz: 205, dies: 0.09, loud: 0.6 },
          { hz: 410, dies: 0.05, loud: 0.34 },
          { hz: 655, dies: 0.025, loud: 0.16 },
        ],
        0.5,
      ) * Math.min(1, t / 0.002);
    const poof = dust.run(random() * 2 - 1) * envelope(t, 0.45, 0.03, 0.38);
    return drum + poof * 0.55;
  });
}
/** Feet with nothing under them. */
function scramble(seconds: number) {
  const out = silence(seconds + 0.1);
  for (let n = 0; n * 0.055 < seconds; n++)
    laidOver(out, pop(330 + 55 * (n % 3)), n * 0.055, 0.34);
  return out;
}
/** A toe on wood that will not give, and all that comes of it. The body leaves
 *  the ground, turns over and sits down when the picture's does. */
const TRIPS = { flies: 0.16, sits: 0.8 } as const;
function pratfall() {
  const out = silence(1.5);
  const toe = sound(0.2, (t) =>
    struck(t, [
      { hz: 330, dies: 0.05, loud: 0.55 },
      { hz: 720, dies: 0.022, loud: 0.3 },
    ]),
  );
  laidOver(out, toe, 0);
  laidOver(out, boing(215, 0.55), 0.015, 0.95);
  laidOver(out, scramble(TRIPS.flies), 0.04, 0.8);
  laidOver(out, whirl(TRIPS.sits - TRIPS.flies), TRIPS.flies, 0.75);
  laidOver(out, bonk(), TRIPS.sits, 1.1);
  return out;
}

/** How far a wave at that pitch has come after so long, in whole turns: the
 *  next piece takes it up there, and no seam is heard between them. */
const turnsIn = (seconds: number, hz: (t: number) => number) =>
  silence(seconds).reduce((sum, _, i) => sum + hz(i / RATE) / RATE, 0) % 1;
/** A slide whistle: breath and a round tone, its plunger always moving. */
function whistle(
  seconds: number,
  hz: (t: number) => number,
  loud: (t: number) => number,
  turned = 0,
) {
  const random = randomFrom(115);
  const breath = filter("band", 900, 2.2);
  const tone = sings(seconds, hz, loud, 0.1, turned);
  return tone.map((v, i) => {
    const t = i / RATE;
    if (i % 64 === 0) breath.tune(hz(t) * 1.5, 2.2);
    return v + breath.run(random() * 2 - 1) * loud(t) * 0.35;
  });
}
/** The whistle's pitch where the box leaves a head, at the top, where time
 *  goes slow round it, and on the ground. */
const PITCH = { head: 430, top: 1180, slow: 760, ground: 285 } as const;
/** Thrown: up and up, wobbling as it turns over at the top (seconds in). */
const TOP = { from: 0.6, at: 2.2 } as const;
/** How much longer it takes to come down as far as it went up. */
const FLOATS = 1.7;
const wobble = (t: number) =>
  1 + 0.13 * eased((t - TOP.from) / 0.45) * Math.sin(2 * Math.PI * 4.6 * t);
const flownHz = (t: number) => {
  // As a thrown thing's height: quick at first, slower to the top, and back.
  const off = (t - TOP.at) / TOP.at;
  const k = 1 - (off > 0 ? off / FLOATS : off) ** 2;
  return glide(PITCH.head, PITCH.top, k);
};
/** It is thrown for so long before the picture cuts to where it comes down. */
const THROWN_S = 4.2;
/** Heard as it goes up; for a moment far up there, as it turns over; and as it
 *  comes near again. Between those somebody speaks. */
const HEARD = [
  { from: -0.05, to: 0.95, loud: 1 },
  { from: 1.88, to: 2.56, loud: 0.55 },
  { from: 3.72, to: Infinity, loud: 1 },
] as const;
const heardAt = (t: number) =>
  HEARD.reduce(
    (sum, { from, to, loud }) =>
      sum + loud * eased((t - from) / 0.14) * eased((to - t) / 0.14),
    0,
  );
const WHISTLES = 0.36;
const thrownHz = (t: number) => flownHz(t) * wobble(t);
/** Coming down, all the way to where it is caught. */
const fallingHz = (seconds: number) => (t: number) => {
  const k = t / seconds;
  return (
    glide(flownHz(THROWN_S), PITCH.slow, k ** 1.3) *
    (1 + (wobble(THROWN_S + t) - 1) * (1 - k))
  );
};
const thrown = (seconds: number) =>
  whistle(
    seconds,
    thrownHz,
    (t) => WHISTLES * heardAt(t) * (0.55 + 0.45 * eased(t / 0.9)),
  );
const falling = (seconds: number) =>
  whistle(
    seconds,
    fallingHz(seconds),
    () => WHISTLES,
    turnsIn(THROWN_S, thrownHz),
  );
/** In time gone slow: the same whistle, sinking like a thing in honey; the
 *  bubble pops as it touches down. */
const POPS_BEFORE_END = 0.13;
const FALLING_S = 1.05;
function sinking(seconds: number) {
  const sinks = seconds - POPS_BEFORE_END;
  const out = whistle(
    seconds,
    (t) => {
      const k = Math.min(1, t / sinks);
      return (
        glide(PITCH.slow, PITCH.ground, eased(k) * 0.5 + k * 0.5) *
        (1 + 0.035 * Math.sin(2 * Math.PI * 1.5 * t))
      );
    },
    (t) =>
      // (The fall's whistle is cut off; slow time's comes in after it.)
      WHISTLES * 0.6 * eased((t - 0.3) / 0.45) * eased((sinks - t) / 0.3),
    turnsIn(THROWN_S, thrownHz) + turnsIn(FALLING_S, fallingHz(FALLING_S)),
  );
  laidOver(out, pop(520), sinks, 0.8);
  return out;
}
/** The fall is over at once: a cork, and a net that gives and gives back. */
function catches() {
  const out = silence(0.7);
  laidOver(out, pop(330), 0, 0.8);
  laidOver(
    out,
    sings(
      0.62,
      (t) => 190 * (1 - 0.32 * Math.sin(Math.PI * eased(t / 0.42))),
      (t) => 0.5 * Math.exp(-t / 0.2) * envelope(t, 0.62, 0.006, 0.2),
      0.4,
    ),
    0.01,
    0.9,
  );
  return out;
}
/** Eyes open, and somebody hops: a pop, and a small spring. */
function startled() {
  const out = silence(0.55);
  laidOver(out, pop(560), 0, 0.7);
  laidOver(out, boing(330, 0.42), 0.09, 0.5);
  return out;
}

/** A small quick head, there and back: twice. */
function shakesQuick() {
  const out = silence(0.24);
  for (const at of [0, 0.11])
    laidOver(
      out,
      sings(
        0.1,
        (t) => 520 + 380 * Math.sin((Math.PI * t) / 0.1),
        (t) => 0.3 * envelope(t, 0.1, 0.015, 0.05),
      ),
      at,
    );
  return out;
}
/** A nervous one: every chestnut in the bag. */
function shakesRattle() {
  const out = silence(0.42),
    random = randomFrom(116);
  for (let at = 0; at < 0.33; at += 0.028 + random() * 0.014) {
    const hz = 620 + 380 * random();
    laidOver(
      out,
      sound(0.06, (t) =>
        struck(t, [
          { hz, dies: 0.012, loud: 0.5 },
          { hz: hz * 2.1, dies: 0.006, loud: 0.25 },
        ]),
      ),
      at,
      0.85 + 0.45 * random(),
    );
  }
  return out;
}
/** And one slow, like an old door that would rather not. */
const shakesCreak = () =>
  creak(
    0.6,
    (k) => 24 + 34 * Math.sin(Math.PI * k),
    [
      { hz: 330, dies: 0.016, loud: 0.42 },
      { hz: 640, dies: 0.012, loud: 0.3 },
      { hz: 1080, dies: 0.007, loud: 0.16 },
    ],
    117,
  );

/** And out of it again: foof. */
const uncurl = () => whoosh(0.3, 1500, 420, 118).map((v) => v * 0.8);

export const comicSounds: Makers = {
  "shake-quick": shakesQuick,
  "shake-rattle": shakesRattle,
  "shake-creak": shakesCreak,
  duck,
  zip,
  twang,
  curl,
  uncurl,
  zoom,
  "rush-up": rushUp,
  "rush-down": rushDown,
  pratfall,
  "whistle-thrown": (s) => thrown(s.for ?? THROWN_S),
  "whistle-falling": (s) => falling(s.for ?? FALLING_S),
  "bubble-catches": catches,
  "whistle-sinking": (s) => sinking(s.for ?? 2.6),
  startled,
};
export const isComic = (kind: string) => kind in comicSounds;
