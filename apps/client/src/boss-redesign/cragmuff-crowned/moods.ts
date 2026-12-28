// What its face does in each moment: how far its lids are down, how its
// brows sit, and the line of its mouth. Looks only; features.ts paints them.
import type { Look } from "../kit/eye";
import { bow } from "../kit/mouth";
import type { Expression, Mouth } from "../cragmuff/face";
import type { RamMouth } from "./ram-mouth";
import type { StoryMood } from "../../art/story-faces";

/** How high a brow's end by the nose and its outer end are over their place. */
type Brow = [nose: number, outer: number];
export interface EyeSet {
  /** Open, and set like this; or shut in one of three ways. */
  eye: Look | "closed" | "hurt" | "dizzy";
  /** The screen-left brow, then the other: one raised, it looks down on you. */
  brows: [Brow, Brow];
}
const both = (nose: number, outer: number): EyeSet["brows"] => [
  [nose, outer],
  [nose, outer],
];
const ROYAL: EyeSet["brows"] = [
  [-4, 1],
  [2, 10],
];
export const EYES: Record<Expression, EyeSet> = {
  idle: {
    eye: { lid: 0.4, tilt: 0.12, lower: 0.12, drop: -0.14, pupil: 0.95 },
    brows: ROYAL,
  },
  closed: { eye: "closed", brows: ROYAL },
  glare: {
    eye: {
      lid: 0.3,
      tilt: 0.52,
      lower: 0.16,
      drop: 0.02,
      pupil: 0.8,
      crease: 0.5,
    },
    brows: both(-8, 8),
  },
  wide: {
    eye: { lid: -0.06, tilt: 0, drop: 0, pupil: 0.55 },
    brows: both(11, 9),
  },
  hurt: { eye: "hurt", brows: both(-3, 0) },
  dizzy: { eye: "dizzy", brows: both(9, 1) },
  annoyed: {
    eye: {
      lid: 0.42,
      tilt: 0.36,
      lower: 0.14,
      drop: -0.04,
      pupil: 0.86,
      crease: 0.35,
    },
    brows: [
      [-7, 4],
      [-4, 11],
    ],
  },
  fierce: {
    eye: {
      lid: 0.26,
      tilt: 0.7,
      lower: 0.2,
      drop: 0.04,
      pupil: 0.8,
      lit: true,
      crease: 0.7,
    },
    brows: both(-10, 12),
  },
  shut: { eye: "closed", brows: both(-8, 7) },
};
export const STORY_EYES: Record<StoryMood, EyeSet> = {
  sad: {
    eye: { lid: 0.34, tilt: -0.5, lower: 0.06, drop: 0.1 },
    brows: both(11, -3),
  },
  worried: { eye: { lid: 0.16, tilt: -0.4, drop: 0 }, brows: both(13, 0) },
  gentle: { eye: { lid: 0.3, tilt: -0.08, lower: 0.2 }, brows: both(5, 4) },
  surprised: { eye: { lid: -0.06, tilt: 0, pupil: 0.65 }, brows: both(12, 11) },
  ashamed: {
    eye: { lid: 0.52, tilt: -0.4, lower: 0.1, drop: 0.1 },
    brows: both(9, -3),
  },
  listening: {
    eye: { lid: 0.12, tilt: 0.02 },
    brows: [
      [3, 5],
      [8, 11],
    ],
  },
  determined: {
    eye: { lid: 0.24, tilt: 0.42, lower: 0.1, crease: 0.3 },
    brows: both(-6, 7),
  },
};

/** A bump round `at`, `wide` to each side. */
const bump = (u: number, at: number, wide: number) => bow((u - at) / wide);
/** Its ends hang: it is not amused. */
const sulk = (u: number, deep: number) => -deep * Math.abs(u) ** 1.7;
const CALM = {
  // One end pulled up: a sulk that is sure of itself.
  pout: {
    half: 1,
    line: (u: number) => sulk(u, 6.2) + (u > 0 ? 6 * u ** 1.5 : 0),
  },
  wavy: {
    half: 1,
    line: (u: number) => 2.6 * Math.sin(u * Math.PI * 1.9) - 1.5,
  },
  flat: { half: 0.75, line: () => -1 },
};
const CLOSED: Record<Mouth, RamMouth> = {
  ...CALM,
  sneer: {
    half: 0.95,
    line: (u) => sulk(u, 6.4) + 2.6 * bump(u, 0.3, 0.7),
    puff: 0.7,
  },
  snarl: {
    half: 0.9,
    line: (u) => sulk(u, 7) + 1.3 * Math.cos(u * Math.PI * 2) + 0.6,
    puff: 1,
  },
  grit: {
    half: 0.95,
    line: (u) => sulk(u, 2.6) + 1.5 * Math.cos(u * Math.PI * 3),
    puff: 0.9,
  },
  roar: {
    half: 0.86,
    line: (u) => 3 - 7 * u ** 2,
    gape: (u) => 15.5 * bow(u, 0.5),
  },
};
const TOOTHY: Record<Mouth, RamMouth> = {
  ...CALM,
  sneer: {
    half: 1,
    line: (u) => sulk(u, 6) + 3 * bump(u, 0.4, 0.7),
    gape: (u) => 5.6 * bow(u, 0.4),
    row: 0.86,
  },
  snarl: {
    half: 1.05,
    line: (u) => sulk(u, 6.5) + 3.4,
    gape: (u) => 8.6 * bow(u, 0.3),
    row: 0.8,
    puff: 0.8,
  },
  grit: {
    half: 1.05,
    line: (u) => sulk(u, 2.4) + 2,
    gape: (u) => 7.4 * bow(u, 0.3),
    row: 0.84,
    puff: 0.6,
  },
  roar: {
    half: 1.05,
    line: (u) => 3 - 6.5 * u ** 2,
    gape: (u) => 15.5 * bow(u, 0.5),
    row: 0.33,
  },
};
// Two to choose from (docs/bosses-own-design/cragmuff-mouths.webp): the other goes once one is picked.
const VARIANT = "closed" as string;
export const MOUTHS = VARIANT === "closed" ? CLOSED : TOOTHY;
