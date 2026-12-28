// What its face does in each moment: how far its lids are down, how its
// brows sit, and the line of its mouth. Looks only; features.ts paints them.
import type { Look } from "../kit/eye";
import { bow, type MouthShape } from "../kit/mouth";
import type { Expression, Mouth } from "../cragmuff/face";
import type { Lift } from "./brows";
import type { StoryMood } from "../../art/story-faces";

export interface EyeSet {
  /** Open, and set like this; or shut in one of three ways. */
  eye: Look | "closed" | "hurt" | "dizzy";
  /** The screen-left brow, then the other: one raised, it looks down on you. */
  brows: [Lift, Lift];
  /** How red its cheeks are (else 0.55). */
  red?: number;
}
export interface RamMouth extends MouthShape {
  /** The lower lip is pushed up under it: a crease. */
  pushed?: boolean;
}
const both = (nose: number, outer: number): EyeSet["brows"] => [
  [nose, outer],
  [nose, outer],
];
/** Stern, but at ease. */
const EASY = both(6, -2);
export const EYES: Record<Expression, EyeSet> = {
  idle: {
    eye: { lid: 0.36, tilt: 0.42, lower: 0.06, drop: 0.08, pupil: 0.9 },
    brows: EASY,
  },
  closed: { eye: "closed", brows: EASY },
  glare: {
    eye: { lid: 0.42, tilt: 0.62, lower: 0.06, drop: 0.12, pupil: 0.86 },
    brows: both(1, 0),
    red: 0.66,
  },
  wide: {
    eye: { lid: -0.06, tilt: 0, drop: 0, pupil: 0.6 },
    brows: both(20, -3),
  },
  hurt: { eye: "hurt", brows: both(6, -8) },
  dizzy: { eye: "dizzy", brows: both(18, -10) },
  annoyed: {
    eye: { lid: 0.42, tilt: 0.58, lower: 0.06, drop: 0.12, pupil: 0.88 },
    brows: both(2, 0),
    red: 0.72,
  },
  fierce: {
    eye: { lid: 0.46, tilt: 0.72, lower: 0.1, drop: 0.14, pupil: 0.84 },
    brows: both(-1, 0),
    red: 0.92,
  },
  shut: { eye: "closed", brows: both(0, -3), red: 0.8 },
};
export const STORY_EYES: Record<StoryMood, EyeSet> = {
  sad: {
    eye: { lid: 0.3, tilt: -0.5, lower: 0.06, drop: 0.1 },
    brows: both(21, -15),
  },
  worried: { eye: { lid: 0.16, tilt: -0.4, drop: 0 }, brows: both(22, -12) },
  gentle: { eye: { lid: 0.26, tilt: -0.08, lower: 0.2 }, brows: both(15, -8) },
  surprised: {
    eye: { lid: -0.06, tilt: 0, pupil: 0.65 },
    brows: both(21, -2),
  },
  ashamed: {
    eye: { lid: 0.48, tilt: -0.4, lower: 0.1, drop: 0.1 },
    brows: both(18, -14),
  },
  listening: {
    eye: { lid: 0.12, tilt: 0.02 },
    brows: [
      [12, -7],
      [18, -2],
    ],
  },
  determined: {
    eye: { lid: 0.36, tilt: 0.5, lower: 0.08, drop: 0.08, pupil: 0.9 },
    brows: both(3, -1),
  },
};

/** Pulled down at both ends: it is not amused. */
const sulk = (u: number, deep: number) => -deep * Math.abs(u) ** 1.7;
export const MOUTHS: Record<Mouth, RamMouth> = {
  pout: { half: 0.95, line: (u) => sulk(u, 5.4), pushed: true },
  // Crosser: pulled further down, his lips pressed harder. No teeth.
  sneer: { half: 1, line: (u) => sulk(u, 6.7), pushed: true },
  snarl: { half: 1.12, line: (u) => sulk(u, 8.2) + 0.6, pushed: true },
  grit: { half: 1.12, line: (u) => sulk(u, 7), pushed: true },
  // Only its roar opens, on one small flat row.
  roar: {
    half: 1.2,
    line: (u) => 1.6 - 3 * u ** 2,
    gape: (u) => 12.5 * bow(u, 0.5),
    teeth: 0.4,
  },
  wavy: { half: 1.3, line: (u) => 2.6 * Math.sin(u * Math.PI * 1.9) - 2.5 },
  flat: { half: 0.9, line: () => -2 },
};
