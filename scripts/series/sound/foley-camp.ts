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
/** Three of them, each with its own voice and its own pace. They fall silent
 *  one after another: so long before the end. */
const CRICKETS = [
  { hz: 4150, bar: 0.86, loud: 0.018, silent: 0 },
  { hz: 3780, bar: 1.13, loud: 0.013, silent: 0.6 },
  { hz: 4490, bar: 0.97, loud: 0.01, silent: 1.2 },
] as const;
/** Three quick rubs of a wing. */
const RUB_S = 0.07,
  RUBS_S = 3 * RUB_S;
/** Each: its rubs, a rest, again. */
const crickets = (seconds: number) =>
  sound(seconds, (t) =>
    CRICKETS.reduce((sum, { hz, bar, loud, silent }) => {
      const now = t % bar,
        // (None breaks off in the middle of its rubs.)
        isOver = t - now + RUBS_S > seconds - silent;
      if (isOver || now > RUBS_S) return sum;
      const rub = Math.sin((Math.PI * now) / RUB_S) ** 2;
      return (
        sum + Math.sin(2 * Math.PI * hz * t) * rub * loud * Math.min(1, t / 0.6)
      );
    }, 0),
  );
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
/** A drop falls in water. (What plays under it: suspense.ts.) */
function ink() {
  let turns = 0;
  return sound(0.13, (t) => {
    turns += (340 + 6200 * Math.min(t, 0.09)) / RATE;
    return Math.sin(2 * Math.PI * turns) * envelope(t, 0.13, 0.005, 0.09) * 0.3;
  });
}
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
  ink,
  "eye-opens": eyeOpens,
  "arm-down": armDown,
};
