/** The morning after the rain: last drips, a drop in a puddle, one bird, a chestnut
 *  put away. */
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

/** A drop goes under and shuts a bubble in: a clear note that slides up. */
function plop(hz: number, slides: number, dies: number) {
  let turns = 0;
  return sound(dies * 6, (t) => {
    turns += (hz * (1 + slides * (1 - Math.exp(-t / 0.05)))) / RATE;
    const sings =
      Math.sin(2 * Math.PI * turns) + 0.22 * Math.sin(4 * Math.PI * turns);
    return sings * Math.exp(-t / dies) * envelope(t, dies * 6, 0.003, 0.05);
  });
}
/** Clear and round, with the bits that come down after it. */
function plink() {
  const out = silence(1);
  laidOver(out, plop(1046, 0.5, 0.12), 0, 0.34);
  for (const [at, hz, loud] of [
    [0.19, 1900, 0.05],
    [0.25, 2300, 0.035],
    [0.31, 1650, 0.045],
  ])
    laidOver(out, plop(hz, 0.4, 0.03), at, loud);
  return out;
}
/** One bird's note: up, or up and over. */
const chirp = (hz: number, bends: number, seconds: number) => {
  let turns = 0;
  return sound(seconds, (t) => {
    turns += (hz * (1 + bends * Math.sin((Math.PI * t) / seconds))) / RATE;
    return Math.sin(2 * Math.PI * turns) * envelope(t, seconds, 0.02, 0.05);
  });
};
/** The first one up: two short notes and a long one. */
function firstBird() {
  const out = silence(0.8);
  laidOver(out, chirp(2700, 0.1, 0.08), 0, 0.11);
  laidOver(out, chirp(2950, 0.12, 0.08), 0.14, 0.11);
  laidOver(out, chirp(3250, -0.16, 0.24), 0.29, 0.13);
  return out;
}

/** One chestnut onto the others, in a paper bag. */
function nutLands() {
  const random = randomFrom(119),
    paper = filter("band", 1700, 0.7);
  return sound(
    0.2,
    (t) =>
      struck(t, [
        { hz: 410, dies: 0.03, loud: 0.5 },
        { hz: 860, dies: 0.014, loud: 0.3 },
      ]) *
        Math.min(1, t / 0.002) +
      0.5 * paper.run(random() * 2 - 1) * envelope(t, 0.2, 0.004, 0.17),
  );
}

export const morningSounds: Makers = {
  "nut-lands": nutLands,
  drip: () => plop(1480, 0.35, 0.05),
  plink,
  "first-bird": firstBird,
};
