/** The camp at night, and what is up in the tree. */
import { breeze, whoosh } from "./air";
import { envelope, filter, randomFrom, RATE, sound } from "./dsp";
import type { Makers } from "./foley";

function fire(seconds: number) {
  const random = randomFrom(91);
  const snap = filter("band", 2100, 1.1),
    bed = filter("low", 320);
  let crack = 0;
  return sound(seconds, (t) => {
    if (random() < 7 / RATE) crack = 0.3 + random() ** 2;
    crack *= 0.9975;
    const n = random() * 2 - 1;
    return (
      (snap.run(n * crack) * 0.6 + bed.run(n) * 0.16) *
      envelope(t, seconds, 0.3, 0.5)
    );
  });
}
/** Three quick rubs of a wing, a rest, again. */
const crickets = (seconds: number) =>
  sound(seconds, (t) => {
    const bar = t % 0.86,
      rub = bar < 0.21 ? Math.sin((Math.PI * bar) / 0.07) ** 2 : 0;
    return (
      Math.sin(2 * Math.PI * 4150 * t) *
      rub *
      0.022 *
      envelope(t, seconds, 0.6, 0.6)
    );
  });
/** Breaths in and out: `every` seconds, `deep` the pitch of the air. */
const breaths = (seconds: number, every: number, deep: number, seed: number) =>
  breeze(seconds, deep, 1.3, seed, (t) => {
    const k = (t % every) / every;
    const goesIn = envelope(k, 0.36, 0.2, 0.12),
      out = envelope(k - 0.44, 0.5, 0.1, 0.38);
    return (goesIn * 0.55 + out) * envelope(t, seconds, 0.2, 0.3);
  });
/** The three asleep, none in step with another. */
function sleepers(seconds: number) {
  const all = [
    breaths(seconds, 2.3, 900, 92),
    breaths(seconds, 2.9, 700, 93),
    breaths(seconds, 4.1, 420, 94),
  ];
  return all[0].map((v, i) => (v + all[1][i] + all[2][i]) * 0.13);
}
/** A drop falls in water, and a low note comes up under it. */
function ink() {
  let turns = 0;
  return sound(3, (t) => {
    turns += (t < 0.09 ? 340 + 6200 * t : 900) / RATE;
    const drop = Math.sin(2 * Math.PI * turns) * envelope(t, 0.13, 0.005, 0.09);
    const under =
      Math.sin(2 * Math.PI * 110 * t) * 0.16 +
      Math.sin(2 * Math.PI * 116.5 * t) * 0.12 +
      Math.sin(2 * Math.PI * 220 * t) * 0.05;
    return drop * 0.3 + under * envelope(t, 3, 0.9, 1.6);
  });
}
/** The air when nothing in it makes a sound: a tone nobody notices until it
 *  stops. */
const stillAir = (seconds: number) =>
  breeze(
    seconds,
    260,
    0.6,
    98,
    (t) => 0.028 * (1 + 0.25 * Math.sin(t * 0.9)) * Math.min(1, t / 1.2),
  );
/** A wet blink. */
function eyeOpens() {
  const random = randomFrom(96);
  const wet = filter("band", 1500, 3);
  return sound(0.4, (t, i) => {
    if (i % 32 === 0) wet.tune(1100 + 2600 * t, 3);
    return wet.run(random() * 2 - 1) * envelope(t, 0.3, 0.03, 0.22) * 0.55;
  });
}
/** An arm let down, and its one soft pop. */
function armDown() {
  const slides = whoosh(1.1, 520, 260, 97);
  return slides.map((v, i) => {
    const t = i / RATE - 0.85;
    const pop =
      t > 0 && t < 0.08
        ? Math.sin(2 * Math.PI * (260 + 3200 * t) * t) *
          envelope(t, 0.08, 0.004, 0.05)
        : 0;
    return v * 0.5 + pop * 0.2;
  });
}
export const campSounds: Makers = {
  fire: (s) => fire(s.for ?? 4),
  crickets: (s) => crickets(s.for ?? 4),
  "sleep-breath": (s) => sleepers(s.for ?? 6),
  "far-breath": (s) => breaths(s.for ?? 8, 3.7, 520, 95).map((v) => v * 0.55),
  "still-air": (s) => stillAir(s.for ?? 4),
  ink,
  "eye-opens": eyeOpens,
  "arm-down": armDown,
};
