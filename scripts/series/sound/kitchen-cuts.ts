/** The kitchen's sounds that are recorded: each is one part of a take. */
import { fileURLToPath } from "node:url";
import { samples } from "./dsp";
import { readRecording } from "./recordings";

interface Cut {
  /** Its file in recordings/kitchen. */
  take: string;
  /** In seconds of the take. */
  from: number;
  to: number;
  /** So long until it is there, and until it is gone. */
  opens?: number;
  fades?: number;
}
export const CUTS = {
  "shop-door": { take: "shop-door-bell-2", from: 0.2, to: 0.88 },
  "shop-bell": { take: "shop-door-bell-2", from: 0.8, to: 1.85, fades: 0.3 },
  "bulb-tick": { take: "bulb-1", from: 0.04, to: 0.4 },
  chop: { take: "chop-2", from: 0.27, to: 0.75 },
  "chop-hard": { take: "chop-2", from: 1.07, to: 1.6 },
  "flour-whump": { take: "flour-burst", from: 0, to: 3, fades: 1.2 },
  "flame-pop": { take: "fire-pop-1", from: 0.1, to: 1.2, fades: 0.4 },
  "fire-burst": { take: "fire-pop-2", from: 0.08, to: 1.2, fades: 0.4 },
  "fire-gulp": { take: "oven-gulp-2", from: 0.5, to: 1.15, fades: 0.2 },
  "iron-door": { take: "iron-door-2", from: 0.27, to: 2.17, fades: 1 },
  "spoon-clonk": { take: "spoon-clonk-1", from: 0, to: 0.6 },
  crunch: { take: "crunch-1", from: 0.32, to: 0.92 },
  chews: { take: "crunch-2", from: 0.38, to: 1.05 },
  "ink-creeps": { take: "ink-creep-1", from: 0.3, to: 2.95, fades: 0.5 },
  "chalk-down": { take: "chalk-1", from: 0.48, to: 1.28 },
  "chalk-round": { take: "chalk-1", from: 1.27, to: 2.55 },
} as const satisfies Record<string, Cut>;
/** Goes on for as long as it is wanted. */
const SLIDE = { take: "box-slide-loop", from: 0.2, to: 5.8 } as const;

const OPENS_S = 0.005;
const FADES_S = 0.06;
const takeOf = (take: string) => {
  const [left, right] = readRecording(
    fileURLToPath(new URL(`./recordings/kitchen/${take}.mp3`, import.meta.url)),
  );
  return left.map((v, i) => (v + right[i]) / 2);
};
/** Nothing in it starts or stops with a click. */
const edged = (part: Float32Array, opens = OPENS_S, fades = FADES_S) =>
  part.map(
    (v, i) =>
      v *
      Math.min(1, i / samples(opens)) *
      Math.min(1, (part.length - i) / samples(fades)),
  );
const cut = ({ take, from, to, opens, fades }: Cut) =>
  edged(takeOf(take).slice(samples(from), samples(to)), opens, fades);

export const cutSounds = Object.fromEntries(
  Object.entries(CUTS).map(([kind, how]) => [kind, () => cut(how)]),
) as Record<keyof typeof CUTS, () => Float32Array>;

/** `at` turns to another part of it, so no two slides are the same; `quick` times as
 *  fast, and so much higher. */
export function boxSlides(seconds: number, at: number, quick = 1) {
  const take = takeOf(SLIDE.take).slice(samples(SLIDE.from), samples(SLIDE.to)),
    first = samples(at) % take.length;
  // (There and back again: no seam where it begins anew.)
  const round = 2 * take.length;
  const part = Float32Array.from({ length: samples(seconds) }, (_, i) => {
    const n = (first + Math.round(i * quick)) % round;
    return take[n < take.length ? n : round - 1 - n];
  });
  return edged(part, 0.04, 0.1);
}
