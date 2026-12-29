// What its face does in each moment. Looks only; features.ts paints them.
import type { Look } from "../kit/eye";
import { bow, type MouthShape } from "../kit/mouth";

/** How much lower a brow's end by the nose is, and how far up the brow is. */
interface Brow {
  down: number;
  up: number;
}
type Eye = Look | "asleep" | "hurt" | "dizzy";
export interface EyeSet {
  /** The eye on our left, then the other. */
  eyes: [Eye, Eye];
  brow?: Brow;
  /** Its eyes burn. */
  blaze?: boolean;
  /** How many lashes an open eye has (else all of them). */
  lashes?: number;
}
const both = (eye: Eye): [Eye, Eye] => [eye, eye];
export const EYES = {
  asleep: { eyes: both("asleep") },
  /** Up for the evening, in a story comic: open, calm, heavy with sleep. */
  awake: { eyes: both({ lid: 0.26, tilt: 0.04, lower: 0.04, pupil: 0.84 }) },
  /** A bad dream: asleep, and frowning at it. */
  troubled: { eyes: both("asleep"), brow: { down: 9, up: 3 } },
  /** One eye open, to see who it is. */
  peek: {
    eyes: ["asleep", { lid: 0.34, tilt: 0.3, lower: 0.1, pupil: 0.85 }],
    brow: { down: 10, up: 2 },
  },
  /** Woken from its nap in a temper: heavy lids, one lower than the other. */
  furious: {
    eyes: [
      { lid: 0.46, tilt: 0.34, lower: 0.16, pupil: 0.86 },
      { lid: 0.28, tilt: 0.42, lower: 0.1, pupil: 0.86 },
    ],
    brow: { down: 13, up: 0 },
    blaze: true,
    lashes: 1,
  },
  /** Startled. (Raised, a brow would run into the hollow.) */
  wide: { eyes: both({ lid: -0.06, tilt: 0, pupil: 0.55 }) },
  hurt: { eyes: both("hurt"), brow: { down: 5, up: 1 } },
  dizzy: { eyes: both("dizzy") },
} satisfies Record<string, EyeSet>;
export type MoonEyes = keyof typeof EYES;

const sulk = (u: number, deep: number) => -deep * Math.abs(u) ** 1.7;
export const MOUTHS = {
  /** Pleased with what it dreams, a little higher on one side. */
  smile: { half: 1, line: (u) => 9 * Math.abs(u) ** 1.8 - 5 + 0.8 * u },
  frown: { half: 0.86, line: (u) => sulk(u, 8) + 2 },
  o: {
    half: 0.42,
    line: (u) => 5 * bow(u, 0.5),
    gape: (u) => 13 * bow(u, 0.5),
  },
  snore: {
    half: 1.3,
    line: (u) => 5 * bow(u, 0.6) + 4,
    gape: (u) => 27 * bow(u, 0.5),
  },
  pout: {
    half: 0.95,
    line: (u) => sulk(u, 7) + (u > 0 ? 6 * u ** 1.5 : 0),
  },
  /** A grumpy pout, its lip wobbling: cheeks puffed, no tooth to be seen. */
  grump: {
    half: 1.15,
    line: (u) => sulk(u, 9) + 3 + 2 * Math.sin(u * 6.5) * (1 - u * u),
    dimple: 1,
  },
  /** A wail, wide open and toothless. */
  roar: {
    half: 1.25,
    line: (u) => sulk(u, 13) + 13,
    gape: (u) => 25 * bow(u, 0.52),
  },
  droop: { half: 0.8, line: (u) => sulk(u, 11) + 5 },
} satisfies Record<string, MouthShape>;
export type MoonMouth = keyof typeof MOUTHS;
