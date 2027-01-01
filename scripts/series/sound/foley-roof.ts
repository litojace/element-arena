/** The roof in the rain: wire, iron, glass elevator, wet cloth, and a magnet
 *  that pulls everything of metal to itself. */
import { breeze, whoosh } from "./air";
import {
  envelope,
  filter,
  laidOver,
  randomFrom,
  RATE,
  semitones,
  silence,
  sound,
  type Mode,
} from "./dsp";
import type { Makers } from "./foley";
import { pop, sings } from "./foley-comic";
import { creak } from "./foley-door";
import { hit, pat, row, tick, ting } from "./foley-kitchen";

/** Something of metal struck: `hz` its lowest note, `dull` how soon the high
 *  ones are gone. */
const METAL = [1, 2.32, 3.9, 5.75] as const;
const metal = (hz: number, rings: number, dull = 1) =>
  hit(
    rings * 4,
    METAL.map((over, i): Mode => ({
      hz: hz * over,
      dies: rings / (1 + i * dull),
      loud: 0.5 / (1 + i * 0.8),
    })),
  );
/** Laid over each other, each from when and how loud. */
function together(
  seconds: number,
  all: readonly (readonly [Float32Array, at: number, loud?: number])[],
) {
  const out = silence(seconds);
  for (const [piece, at, loud = 1] of all) laidOver(out, piece, at, loud);
  return out;
}

// The wire.
/** Pulled tight: one thin note that climbs, trembling more and more. */
const WIRE = { from: 392, to: 784 } as const;
const wireClimbs = (seconds: number) =>
  sings(
    seconds,
    (t) => {
      const k = t / seconds;
      return (
        WIRE.from *
        (WIRE.to / WIRE.from) ** k *
        (1 + 0.012 * k * Math.sin(2 * Math.PI * 11 * t))
      );
    },
    (t) => (0.14 + (0.3 * t) / seconds) * envelope(t, seconds, 0.05, 0.02),
    0.5,
  );
/** It runs out behind him: a small ratchet, higher and higher. */
const wirePaysOut = (seconds: number) =>
  row(
    seconds,
    0.042,
    (n) => tick(620 * semitones((n * 0.042 * 11) / seconds)),
    (k) => 0.5 + 0.5 * k,
  );
/** Into a thick warm tail: a soft deep blow, and the breath out of him. */
const thunkInFur = () =>
  together(0.6, [
    [
      hit(0.4, [
        { hz: 118, dies: 0.08, loud: 0.7 },
        { hz: 232, dies: 0.05, loud: 0.5 },
        { hz: 410, dies: 0.025, loud: 0.26 },
      ]),
      0,
    ],
    [pat(301), 0, 1.5],
    [whoosh(0.3, 1500, 600, 302), 0.03, 0.4],
  ]);

// Doors, the bell, the elevator.
const doorBangs = () =>
  together(1.1, [
    [metal(148, 0.13, 1.6), 0],
    [pat(303), 0, 1.6],
    [metal(210, 0.07, 2), 0.13, 0.3],
    [metal(171, 0.06, 2), 0.24, 0.16],
  ]);
const doorClicks = () =>
  together(0.4, [
    [metal(186, 0.05, 2), 0, 0.8],
    [tick(1300), 0.07, 0.6],
  ]);
const ironSwings = () =>
  together(1.1, [
    [
      creak(
        0.42,
        (k) => 40 + 60 * k,
        [
          { hz: 420, dies: 0.014, loud: 0.4 },
          { hz: 980, dies: 0.009, loud: 0.24 },
        ],
        304,
      ),
      0,
      0.8,
    ],
    [metal(164, 0.12, 1.8), 0.2, 0.9],
  ]);
const elevatorBell = () => {
  const out = silence(2);
  for (const [over, loud] of [
    [1, 1],
    [2, 0.3],
  ])
    laidOver(
      out,
      sound(
        2,
        (t) =>
          Math.sin(2 * Math.PI * 1318.5 * over * t) *
          Math.exp((-t * over) / 0.42) *
          Math.min(1, t / 0.002) *
          0.4,
      ),
      0,
      loud,
    );
  return out;
};
/** Two glass leaves on their rollers, and the soft stop. */
const elevatorDoors = (seconds: number) =>
  together(seconds + 0.2, [
    [
      breeze(
        seconds,
        520,
        0.9,
        305,
        (t) =>
          envelope(t, seconds, 0.1, 0.12) *
          (0.8 + 0.2 * Math.sin(2 * Math.PI * 19 * t)),
      ),
      0,
    ],
    [pat(306), seconds - 0.04, 0.7],
  ]);
/** A motor under the floor: it starts, and it goes away from us, down. */
const motor = (seconds: number) =>
  sings(
    seconds,
    (t) => 164 * (0.82 + 0.18 * Math.min(1, t / 0.3)) * 2 ** (-t / seconds / 6),
    (t) =>
      0.3 *
      envelope(t, seconds, 0.12, 0.3) *
      (0.9 + 0.1 * Math.sin(2 * Math.PI * 24 * t)),
    0.8,
  );

// What the tail pulls.
/** How deep each thing rings, and how long. */
const THINGS = {
  bucket: [330, 0.1],
  umbrella: [523, 0.06],
  spoon: [1175, 0.11],
  bell: [1480, 0.2],
} as const;
const thingSounds = Object.fromEntries(
  Object.entries(THINGS).map(([what, [hz, rings]]) => [
    `${what}-clinks`,
    () => metal(hz, rings),
  ]),
);
/** It winds up: a whirr that climbs, and rattles all that hangs on it. */
const tailSpins = (seconds: number) => {
  const air = whoosh(seconds * 1.6, 300, 2300, 307);
  return sings(
    seconds,
    (t) => 130 * 2 ** ((2.1 * t) / seconds),
    (t) =>
      0.26 *
      (0.4 + (0.6 * t) / seconds) *
      envelope(t, seconds, 0.05, 0.05) *
      (0.72 + 0.28 * Math.sin(2 * Math.PI * (9 + (16 * t) / seconds) * t)),
    0.7,
  ).map((v, i) => v + air[i] * 0.5);
};
const tailHums = (seconds: number) =>
  sings(
    seconds,
    (t) => 196 + (60 * t) / seconds,
    (t) => 0.24 * (t / seconds) ** 1.3 * envelope(t, seconds, 0.1, 0.05),
    0.6,
  );
/** Small and loose, every nail of the roof. */
function nailsRattle(seconds: number) {
  const random = randomFrom(308);
  return row(
    seconds,
    0.05,
    () => tick(1500 + 1400 * random()),
    () => 0.3 + 0.5 * random(),
  );
}
const keysFly = (seconds: number) => {
  const random = randomFrom(309);
  return row(
    seconds,
    0.045,
    () => metal(1900 + 900 * random(), 0.03),
    (k) => 0.4 + 0.6 * k,
  );
};
/** An indoor crash behind an iron door: things fall, somebody runs. */
function clatter(seconds: number) {
  const random = randomFrom(310),
    out = silence(seconds + 0.5);
  for (let at = 0; at < seconds * 0.55; at += 0.04 + 0.08 * random())
    laidOver(
      out,
      metal(280 + 900 * random() ** 2, 0.05 + 0.05 * random()),
      at,
      0.4 + 0.6 * random(),
    );
  laidOver(
    out,
    row(seconds * 0.45, 0.075, (n) => pat(311 + n)),
    seconds * 0.55,
    0.9,
  );
  return out;
}

// Wet cloth, wet stone, hot coals.
const clothDrags = (seconds: number) =>
  breeze(
    seconds,
    640,
    0.6,
    320,
    (t) => envelope(t, seconds, 0.08, 0.2) * (0.75 + 0.25 * Math.sin(41 * t)),
  );
const wetFlap = () =>
  together(0.5, [
    [pat(321), 0, 1.4],
    [whoosh(0.4, 900, 380, 322), 0, 1.1],
    [pat(323), 0.16, 0.7],
  ]);
/** A sucker on iron. */
const wetSlap = (seed: number) =>
  together(0.24, [
    [pat(seed), 0, 1.3],
    [pop(210 + 12 * (seed % 5)), 0.012, 0.7],
    [metal(240, 0.03, 2), 0, 0.3],
  ]);
const hotCoals = (seconds: number) => {
  const random = randomFrom(325);
  let spits = 0;
  return breeze(seconds, 4200, 0.5, 326, (t) => {
    if (random() < 26 / RATE) spits = 0.5 + 0.5 * random();
    spits *= 0.9992;
    return (0.16 + 0.7 * spits) * envelope(t, seconds, 0.1, 0.4);
  });
};
/** The bottom of forty floors: a drop, and the shaft that gives it back. */
const deepDrip = () => {
  const drop = pop(640);
  return together(1.6, [
    [drop, 0, 0.7],
    ...[0.17, 0.36, 0.57, 0.82].map(
      (at, i) => [drop, at, 0.34 * 0.62 ** i] as const,
    ),
  ]);
};
/** The breath of it, before anything drips. */
const shaftAir = (seconds: number) => {
  const low = breeze(seconds, 210, 2.4, 327, () => 1),
    high = breeze(seconds, 590, 3, 328, () => 0.4);
  return sound(
    seconds,
    (t, i) =>
      (low[i] + high[i]) *
      envelope(t, seconds, 0.5, 0.2) *
      (0.85 + 0.15 * Math.sin(1.9 * t)),
  );
};

// Current.
const buzz = (hz: number, t: number) => {
  let sum = 0;
  for (let n = 1; n <= 9; n++)
    sum += Math.sin(2 * Math.PI * hz * n * t + n) / n ** 0.8;
  return sum;
};
const railHums = (seconds: number) =>
  sound(
    seconds,
    (t) =>
      buzz(120, t) *
      0.09 *
      (0.35 + (0.65 * t) / seconds) *
      envelope(t, seconds, 0.12, 0.03),
  );
/** One bolt: it is there at once, tears, and is gone. */
function bolt(seconds: number, seed: number) {
  const random = randomFrom(seed),
    tears = filter("band", 2400, 0.6);
  let crack = 1;
  return sound(seconds, (t) => {
    if (random() < 190 / RATE) crack = 0.3 + 0.7 * random();
    crack *= 0.9985;
    return (
      (tears.run(random() * 2 - 1) * crack * 1.5 + buzz(120, t) * 0.13) *
      envelope(t, seconds, 0.012, seconds * 0.6)
    );
  });
}
/** All the neon of the street takes it in: the hum swells, a fifth over it. */
const humSwells = (seconds: number) =>
  sound(
    seconds,
    (t) =>
      (buzz(130.8, t) + 0.7 * buzz(196.2, t)) *
      0.09 *
      Math.sin((Math.PI * t) / seconds) ** 1.4,
  );
/** Its hum slides down the wire, and that was the light. */
const humDies = (seconds: number) =>
  sings(
    seconds,
    (t) => 261.6 * 2 ** ((-1.9 * t) / seconds),
    (t) => 0.3 * (1 - t / seconds) ** 1.2 * envelope(t, seconds, 0.02, 0.1),
    0.7,
  );
/** A row of the city, off or on again: one switch; the further the lower, and
 *  the more of the street is round it. */
const ROWS = 5;
const clacks = Object.fromEntries(
  Array.from({ length: ROWS }, (_, far) => [
    `clack-${far}`,
    () =>
      together(0.7, [
        [metal(420 * semitones(-3 * far), 0.045, 2), 0],
        [tick(1500 * semitones(-3 * far)), 0, 0.7],
        [metal(420 * semitones(-3 * far), 0.045, 2), 0.13, 0.07 * far],
      ]),
  ]),
);

// Small things.
/** A tired wet foot on a concrete stair: soft, heavy, and the stairwell says it
 *  once more. Left and right are not quite the same. */
const stairStep = (foot: 0 | 1) => {
  const step = (loud: number) =>
    together(0.24, [
      [
        hit(0.2, [
          { hz: 112 - 8 * foot, dies: 0.045, loud: 0.5 * loud },
          { hz: 236 - 14 * foot, dies: 0.022, loud: 0.26 * loud },
        ]),
        0,
      ],
      [pat(361 + foot), 0, 0.9 * loud],
    ]);
  return together(0.4, [
    [step(1), 0],
    [step(0.3), 0.085],
  ]);
};
/** Air let out through an open mouth, all of it: it falls as it goes. */
const tiredBreath = (seconds: number) =>
  together(seconds + 0.1, [
    [whoosh(seconds, 1250, 520, 371), 0, 0.8],
    [whoosh(seconds, 2300, 1300, 372), 0, 0.25],
  ]);
const elastic = () =>
  together(0.4, [
    [
      sings(
        0.24,
        (t) => 540 + 240 * Math.exp(-t / 0.03),
        (t) =>
          0.4 *
          Math.exp(-t / 0.06) *
          (0.6 + 0.4 * Math.cos(2 * Math.PI * 34 * t)),
        0.4,
      ),
      0,
    ],
    [tick(900), 0, 0.5],
  ]);
const brightNote = () =>
  together(1.2, [
    [ting(1046.5), 0],
    [ting(1568), 0.03, 0.8],
  ]);

export const roofSounds: Makers = {
  ...thingSounds,
  ...clacks,
  "tired-breath": (s) => tiredBreath(s.for ?? 0.4),
  "stair-step-left": () => stairStep(0),
  "stair-step-right": () => stairStep(1),
  "wire-climbs": (s) => wireClimbs(s.for ?? 1),
  "wire-pays-out": (s) => wirePaysOut(s.for ?? 1),
  "thunk-in-fur": thunkInFur,
  "door-bangs": doorBangs,
  "door-clicks": doorClicks,
  "iron-swings": ironSwings,
  "elevator-bell": elevatorBell,
  "elevator-doors": (s) => elevatorDoors(s.for ?? 0.6),
  motor: (s) => motor(s.for ?? 1),
  "tail-spins": (s) => tailSpins(s.for ?? 1),
  "tail-hums": (s) => tailHums(s.for ?? 0.8),
  "nails-rattle": (s) => nailsRattle(s.for ?? 0.5),
  "keys-fly": (s) => keysFly(s.for ?? 0.3),
  clatter: (s) => clatter(s.for ?? 0.7),
  "cloth-drags": (s) => clothDrags(s.for ?? 0.5),
  "wet-flap": wetFlap,
  "wet-slap": (s) => wetSlap(330 + Math.round(s.at * 50)),
  "hot-coals": (s) => hotCoals(s.for ?? 2),
  "deep-drip": deepDrip,
  "shaft-air": (s) => shaftAir(s.for ?? 3),
  "rail-hums": (s) => railHums(s.for ?? 1),
  "sign-zap": (s) => bolt(s.for ?? 0.4, 340),
  "one-bolt": (s) => bolt(s.for ?? 0.7, 341),
  "hum-swells": (s) => humSwells(s.for ?? 1),
  "hum-dies": (s) => humDies(s.for ?? 0.8),
  elastic,
  "bright-note": brightNote,
  cup: () => metal(1240, 0.05, 1.4),
};
