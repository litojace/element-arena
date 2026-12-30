/**
 * Feet on the ground: one soft pat for each foot that comes down, when it does
 * (the scenes list them; check-step-sounds.mts holds them to the picture). No
 * two alike: each has its own weight, its own ground, and is a hair early or
 * late, so that they are somebody walking and not a clock.
 */
import { filter, laidOver, randomFrom, silence, sound } from "./dsp";

/** What one foot is like: the sole's own note and the sand's, in Hz; how heavy
 *  it is; and how long the sand goes on, in seconds. */
interface Foot {
  sole: number;
  sand: number;
  heavy: number;
  rustles: number;
}
const PLAIN: Foot = { sole: 210, sand: 1300, heavy: 0.7, rustles: 0.035 };

/** A soft foot on packed sand. */
export function pat(seed: number, asked: Partial<Foot> = {}) {
  const foot = { ...PLAIN, ...asked },
    random = randomFrom(seed);
  const sand = filter("band", foot.sand, 0.7),
    sole = filter("low", foot.sole);
  return sound(0.24, (t) => {
    const n = random() * 2 - 1;
    return (
      sole.run(n) * Math.exp(-t / 0.03) * 1.6 * foot.heavy +
      sand.run(n) * Math.exp(-t / foot.rustles) * 0.3
    );
  });
}

/** How far a step may sound from when its foot comes down, in seconds: less
 *  than anybody sees, enough to hear. */
export const OFF_BEAT = 0.016;
/** Between the lightest and the heaviest of them, as shares of a plain one. */
const LOUD = [0.5, 1] as const,
  PITCHED = [0.78, 1.3] as const;
const between = ([least, most]: readonly [number, number], k: number) =>
  least + (most - least) * k;

/** `seconds` of steps: `lands` is when each foot comes down in them. */
export function steps(seconds: number, lands: readonly number[], seed = 70) {
  const out = silence(seconds + 0.3),
    random = randomFrom(seed);
  lands.forEach((at, i) => {
    const pitch = between(PITCHED, random()),
      foot = pat(seed + i, {
        sole: PLAIN.sole * pitch,
        sand: PLAIN.sand * between(PITCHED, random()),
        heavy: PLAIN.heavy * between([0.75, 1.25], random()),
        rustles: PLAIN.rustles * between([0.6, 1.6], random()),
      });
    const late = OFF_BEAT * (random() * 2 - 1);
    laidOver(out, foot, Math.max(0, at + late), between(LOUD, random()));
  });
  return out;
}
