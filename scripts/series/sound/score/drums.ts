/** What is struck: kettledrum, big drum, wood and brush. */
import { envelope, filter, randomFrom, sound, struck } from "../dsp";
import { hertz, type Note } from "./notes";

/** A kettledrum's skin: its tones over its lowest one. */
const SKIN = [
  { over: 1, dies: 0.55, loud: 1 },
  { over: 1.5, dies: 0.4, loud: 0.62 },
  { over: 1.99, dies: 0.28, loud: 0.42 },
  { over: 2.44, dies: 0.2, loud: 0.3 },
  { over: 2.9, dies: 0.14, loud: 0.22 },
] as const;
/** `for` is how long the hand leaves it alone. */
export function kettledrum({ high, for: rings, loud = 1 }: Note, seed: number) {
  const hz = hertz(high),
    random = randomFrom(seed),
    felt = filter("low", 900),
    modes = SKIN.map((it) => ({ ...it, hz: hz * it.over })),
    seconds = Math.min(rings, 1.6) + 0.12;
  return sound(
    seconds,
    (t) =>
      loud *
      (0.5 * struck(t, modes, 0.25) +
        1.5 * felt.run(random() * 2 - 1) * Math.exp(-t / 0.012)) *
      envelope(t, seconds, 0.0015, 0.11),
  );
}
/** The biggest one: a push of air, and a slap for a phone to hear. */
export function bigDrum({ for: rings, loud = 1 }: Note, seed: number) {
  const random = randomFrom(seed),
    slap = filter("band", 330, 0.9),
    modes = [
      { hz: 58, dies: 0.3, loud: 1 },
      { hz: 97, dies: 0.2, loud: 0.7 },
      { hz: 168, dies: 0.11, loud: 0.5 },
      { hz: 263, dies: 0.07, loud: 0.35 },
    ],
    seconds = Math.min(rings, 1.1) + 0.1;
  return sound(
    seconds,
    (t) =>
      loud *
      (0.55 * struck(t, modes, 1.2) +
        1.1 * slap.run(random() * 2 - 1) * Math.exp(-t / 0.028)) *
      envelope(t, seconds, 0.002, 0.1),
  );
}
/** A hollow block of wood. */
export const block = ({ high, loud = 1 }: Note) => {
  const hz = hertz(high),
    modes = [
      { hz, dies: 0.028, loud: 1 },
      { hz: hz * 1.51, dies: 0.016, loud: 0.4 },
      { hz: hz * 2.6, dies: 0.007, loud: 0.2 },
    ];
  return sound(
    0.2,
    (t) => 0.6 * loud * struck(t, modes) * envelope(t, 0.2, 0.0012, 0.06),
  );
};
/** A stick on the drum's rim: dry, no pitch to speak of. */
export function tick({ high, loud = 1 }: Note, seed: number) {
  const random = randomFrom(seed),
    air = filter("band", 3400, 1.2),
    modes = [
      { hz: hertz(high), dies: 0.011, loud: 1 },
      { hz: hertz(high) * 1.83, dies: 0.006, loud: 0.5 },
    ];
  return sound(
    0.09,
    (t) =>
      loud *
      (0.42 * struck(t, modes) +
        0.5 * air.run(random() * 2 - 1) * Math.exp(-t / 0.004)) *
      envelope(t, 0.09, 0.001, 0.04),
  );
}
/** A wire brush, wiped over a skin. */
export function brush({ for: lasts, loud = 1 }: Note, seed: number) {
  const random = randomFrom(seed),
    wires = filter("band", 5200, 0.7),
    off = filter("low", 7500);
  return sound(
    lasts,
    (t) =>
      0.5 *
      loud *
      off.run(wires.run(random() * 2 - 1)) *
      envelope(t, lasts, 0.012, lasts * 0.75),
  );
}
