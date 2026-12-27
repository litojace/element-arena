/** Air: the noise that moves, breathes and rustles. */
import { envelope, filter, randomFrom, sound } from "./dsp";

/** Air moving past: from one pitch to another. */
export function whoosh(
  seconds: number,
  from: number,
  to: number,
  seed: number,
) {
  const random = randomFrom(seed);
  const air = filter("band", from, 1.6);
  return sound(seconds, (t, i) => {
    if (i % 32 === 0) air.tune(from * (to / from) ** (t / seconds), 1.6);
    return (
      air.run(random() * 2 - 1) *
      envelope(t, seconds, seconds * 0.45, seconds * 0.4)
    );
  });
}
/** A steady breath of air about one pitch, swelling as `swell` says. */
export function breeze(
  seconds: number,
  hz: number,
  q: number,
  seed: number,
  swell: (t: number) => number,
) {
  const random = randomFrom(seed);
  const air = filter("band", hz, q);
  return sound(seconds, (t) => air.run(random() * 2 - 1) * swell(t));
}
