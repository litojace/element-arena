/**
 * The three sounds of fright, the same in every episode: a lamp that dies, one
 * bowed note that slides down as an eye opens in the ink, and two thin strings
 * where nobody is. None starts at a blow but the lamp's own click, and each has
 * its overtones where a phone plays them.
 */
import { envelope, filter, randomFrom, RATE, sound } from "./dsp";
import type { Makers } from "./foley";
import { mix } from "../engine/time";

/** A tone that may slide: `hz` at each second, and how loud its overtones
 *  are. */
function sliding(
  hz: (t: number) => number,
  overtones: number,
  loud: (n: number, hz: number) => number,
) {
  let turns = 0;
  return (t: number) => {
    const now = hz(t);
    turns += now / RATE;
    let sum = 0;
    for (let n = 1; n <= overtones; n++)
      sum += Math.sin(2 * Math.PI * n * turns) * loud(n, n * now);
    return sum;
  };
}
/** From one pitch to another, each moment as many halftones as the last. */
const slide = (from: number, to: number, seconds: number) => (t: number) =>
  from * (to / from) ** Math.min(1, t / seconds);

/** How long the lamp takes to die: over before anybody cries out. */
export const LAMP_DIES_S = 0.58;
/** The lamp dies: a click, and its hum draining down the wire. */
function lampOut() {
  const random = randomFrom(3),
    click = filter("band", 2600, 1.4),
    hum = sliding(
      slide(620, 95, 0.55),
      8,
      (n, hz) => n ** -0.6 / (1 + (hz / 1200) ** 4),
    );
  return sound(LAMP_DIES_S, (t) => {
    const taps =
      Math.exp(-t / 0.003) +
      (t > 0.03 ? 0.5 * Math.exp(-(t - 0.03) / 0.003) : 0);
    return (
      click.run(random() * 2 - 1) * taps * 0.9 +
      hum(t) * 0.107 * envelope(t, LAMP_DIES_S, 0.006, 0.3)
    );
  });
}
/** How long the eye's string is. */
export const EYE_STRING_S = 0.95;
/** One bowed note that slides down: always for the eye in the ink. */
function eyeString() {
  const pitch = slide(160, 95, 0.9),
    // (A bow is never quite even, and never quite clean.)
    string = sliding(
      (t) => pitch(t) * (1 + 0.004 * Math.sin(2 * Math.PI * 5.2 * t)),
      14,
      (n, hz) => n ** -0.75 / (1 + (hz / 1300) ** 4),
    ),
    random = randomFrom(61),
    rosin = filter("band", 900, 1.2);
  return sound(
    EYE_STRING_S,
    (t) =>
      (string(t) * 0.127 + rosin.run(random() * 2 - 1) * 0.04) *
      envelope(t, EYE_STRING_S, 0.12, 0.35),
  );
}
/** Two very high, soft strings, a half step apart. */
const THIN_HZ = [1760, 1864.7] as const;
/** The second one comes in once the first has been there for this share. */
const SECOND_FROM = 0.3;
/** It is cut off so fast: dead, but no click. */
const CUT_S = 0.006;
/** The thin note: out of the wind, from nothing, until it is cut off. */
function thinNote(seconds: number) {
  const strings = THIN_HZ.map((hz, i) =>
    sliding(
      // (Each trembles in its own time.)
      (t) => hz * (1 + 0.0016 * Math.sin(2 * Math.PI * (4.3 + 0.9 * i) * t)),
      3,
      (n) => n ** -1.8,
    ),
  );
  return sound(seconds, (t) => {
    const k = t / seconds,
      second = Math.max(0, (k - SECOND_FROM) / (1 - SECOND_FROM));
    return (
      (strings[0](t) * k ** 1.6 + strings[1](t) * mix(0, 0.8, second ** 1.4)) *
      0.045 *
      Math.min(1, (seconds - t) / CUT_S)
    );
  });
}
export const fearSounds: Makers = {
  "lamp-out": lampOut,
  "eye-string": eyeString,
  "thin-note": (s) => thinNote(s.for ?? 4),
};
