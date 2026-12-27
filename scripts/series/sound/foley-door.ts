/** The house at night: its door, its sign, the weather, and a stamp. */
import { breeze } from "./air";
import {
  envelope,
  filter,
  randomFrom,
  RATE,
  sound,
  struck,
  type Mode,
} from "./dsp";
import type { Makers } from "./foley";

/** Knuckles on a thick door, heard from the room behind it. */
function doorKnock() {
  const random = randomFrom(41);
  const thump = filter("low", 300);
  return sound(
    1,
    (t) =>
      struck(
        t,
        [
          { hz: 104, dies: 0.17, loud: 0.62 },
          { hz: 187, dies: 0.11, loud: 0.48 },
          { hz: 322, dies: 0.06, loud: 0.34 },
          { hz: 610, dies: 0.03, loud: 0.2 },
          { hz: 1130, dies: 0.012, loud: 0.12 },
        ],
        0.1,
      ) *
        Math.min(1, t / 0.0015) +
      thump.run(random() * 2 - 1) * Math.exp(-t / 0.014) * 1.2,
  );
}
/** Wood or metal that sticks and slips: each slip rings the piece. */
function creak(
  seconds: number,
  rate: (k: number) => number,
  rings: readonly Mode[],
  seed: number,
) {
  const random = randomFrom(seed);
  let wait = 0,
    since = 1,
    hard = 0;
  return sound(seconds, (t) => {
    wait -= 1 / RATE;
    since += 1 / RATE;
    if (wait <= 0) {
      wait = (0.8 + random() * 0.4) / rate(t / seconds);
      since = 0;
      hard = 0.6 + random() * 0.4;
    }
    return struck(since, rings) * hard * envelope(t, seconds, 0.12, 0.3);
  });
}
const doorCreak = () =>
  creak(
    2.5,
    (k) => 26 + 46 * Math.sin(Math.PI * k) ** 2 + 18 * k,
    [
      { hz: 410, dies: 0.012, loud: 0.26 },
      { hz: 790, dies: 0.01, loud: 0.22 },
      { hz: 1340, dies: 0.007, loud: 0.16 },
      { hz: 2150, dies: 0.004, loud: 0.08 },
    ],
    43,
  );
const signCreak = () =>
  creak(
    0.95,
    (k) => 34 + 40 * k,
    [
      { hz: 980, dies: 0.009, loud: 0.1 },
      { hz: 1720, dies: 0.006, loud: 0.08 },
    ],
    44,
  );
const knob = () =>
  creak(
    1.9,
    (k) => 11 + 26 * k * k,
    [
      { hz: 1460, dies: 0.011, loud: 0.13 },
      { hz: 2580, dies: 0.008, loud: 0.09 },
      { hz: 3900, dies: 0.004, loud: 0.05 },
    ],
    45,
  );
const wind = (seconds: number) =>
  breeze(
    seconds,
    430,
    1.5,
    46,
    (t) =>
      0.5 *
      (0.6 + 0.4 * Math.sin(t * 1.3 + 1)) *
      envelope(t, seconds, seconds * 0.3, seconds * 0.4),
  );
/** Far off, rolling: no crack to jump at. */
function thunder() {
  const random = randomFrom(47);
  const deep = filter("low", 130, 0.9),
    middle = filter("band", 260, 0.8);
  return sound(4, (t) => {
    const n = random() * 2 - 1;
    const rolls = 0.55 + 0.45 * Math.sin(t * 5.1 + 2 * Math.sin(t * 2.3));
    return (
      (deep.run(n) * 4.2 + middle.run(n) * 1.1) *
      rolls *
      envelope(t, 4, 0.18, 3.4)
    );
  });
}
function stamp() {
  const random = randomFrom(48);
  const paper = filter("band", 1900, 0.8);
  return sound(
    0.6,
    (t) =>
      struck(
        t,
        [
          { hz: 82, dies: 0.12, loud: 0.8 },
          { hz: 168, dies: 0.07, loud: 0.5 },
          { hz: 390, dies: 0.03, loud: 0.24 },
        ],
        0.2,
      ) *
        Math.min(1, t / 0.001) +
      paper.run(random() * 2 - 1) * Math.exp(-t / 0.012) * 0.8,
  );
}
export const doorSounds: Makers = {
  "door-knock": doorKnock,
  "door-creak": doorCreak,
  "sign-creak": signCreak,
  knob,
  wind: (s) => wind(s.for ?? 4),
  thunder,
  stamp,
};
