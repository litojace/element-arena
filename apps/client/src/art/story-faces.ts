/**
 * The faces only the story's comics show: what each one does with the parts a
 * champion's own face has (its eye, a lid, a brow, its mouth). A fight has
 * its five (creature-design.ts MOODS) and never loads these.
 * art/story-eye.ts draws the eyes, art/mouths.ts the mouths.
 */
import type { AnyMood } from "../creature-design";

export const STORY_MOODS = [
  "sad",
  "worried",
  "gentle",
  "surprised",
  "ashamed",
  "listening",
  "determined",
] as const;
export type StoryMood = (typeof STORY_MOODS)[number];
/** Those only the champions have: a guest makes its nearest. */
export const CHAMPION_MOODS = ["proud", "keen"] as const;
export type ChampionMood = (typeof CHAMPION_MOODS)[number];
/** Every face a story can ask of a champion. */
export type ToldMood = StoryMood | ChampionMood;

/** Where the eyes look, as the reader sees it. */
export type Gaze =
  | "left"
  | "right"
  | "up"
  | "down"
  | "up-left"
  | "up-right"
  | "down-left"
  | "down-right"
  // As far as the eyes go: who is small in the picture, so that it is seen.
  | "far-down-left"
  | "far-down-right";

/** A face's mouth, in place of the champion's own smile. */
export type StoryMouth =
  /** Its ends turned down a little. */
  | "low"
  /** It wavers. */
  | "wavering"
  /** A small smile, closed. */
  | "smile"
  /** A small round "oh". */
  | "oh"
  /** Pressed together, and off to one side. */
  | "pressed"
  /** Closed, at rest. */
  | "closed"
  /** Closed, and set. */
  | "firm"
  /** A smile on one side. */
  | "smirk";

export interface StoryFace {
  /**
   * How high the upper lid stands at the eye's outer end and by the nose,
   * of the eye's half height over its middle (1: wide open), and how much of
   * its height the eye keeps under it. None: the eye as it is every day.
   */
  lid?: { outer: number; nose: number; squash: number };
  /** Eyes that are half shut every day open first, and only then come under
   *  the lid: their own has no room to slope, and sad looks cross. */
  opens?: true;
  /** Where the eyes are if the comic doesn't say. */
  gaze?: Gaze;
  /**
   * The brow: how high its two ends stand over its place, and how far its
   * middle bows up (art units).
   */
  brow: { outer: number; nose: number; bow: number };
  mouth: StoryMouth;
}

export const STORY_FACES: Record<ToldMood, StoryFace> = {
  sad: {
    opens: true,
    lid: { outer: 0.3, nose: 0.78, squash: 0.88 },
    gaze: "down",
    brow: { outer: -1, nose: 4, bow: 0.5 },
    mouth: "low",
  },
  worried: {
    opens: true,
    lid: { outer: 0.54, nose: 0.84, squash: 0.94 },
    brow: { outer: -0.4, nose: 6, bow: 0.9 },
    mouth: "wavering",
  },
  gentle: {
    lid: { outer: 0.5, nose: 0.56, squash: 0.88 },
    brow: { outer: -0.6, nose: 0.6, bow: 1.6 },
    mouth: "smile",
  },
  surprised: {
    opens: true,
    brow: { outer: 2.6, nose: 3, bow: 2.2 },
    mouth: "oh",
  },
  ashamed: {
    opens: true,
    lid: { outer: 0.16, nose: 0.5, squash: 0.84 },
    gaze: "down",
    brow: { outer: -0.6, nose: 2.4, bow: 0.4 },
    mouth: "pressed",
  },
  listening: {
    brow: { outer: 0.4, nose: 1, bow: 1.4 },
    mouth: "closed",
  },
  determined: {
    lid: { outer: 0.72, nose: 0.4, squash: 0.88 },
    brow: { outer: 1.6, nose: -1.8, bow: 0.3 },
    mouth: "firm",
  },
  /** Pleased with itself, its brows up. */
  proud: {
    lid: { outer: 0.9, nose: 0.96, squash: 0.98 },
    brow: { outer: 1.4, nose: 2, bow: 2 },
    mouth: "smile",
  },
  /** Ready for it, and glad: brows down, a smile on one side. */
  keen: {
    lid: { outer: 0.8, nose: 0.52, squash: 0.92 },
    brow: { outer: 2, nose: -1.2, bow: 0.8 },
    mouth: "smirk",
  },
};

export const isStoryMood = (mood: string): mood is ToldMood =>
  mood in STORY_FACES;

/** How far a look moves the iris, of the eye's half width and half height. */
const LOOKS = { across: 0.26, up: 0.24, down: 0.18 };
const LOOKS_FAR = { across: 0.44, up: 0.24, down: 0.3 };

/**
 * How far the inside of an eye moves to look `gaze`, of its half width and
 * half height. `mirrored`: the drawing is turned over before it is seen.
 */
export function gazeShift(gaze: Gaze | undefined, mirrored = false) {
  if (!gaze) return undefined;
  const has = (way: string) => gaze.split("-").includes(way);
  const looks = has("far") ? LOOKS_FAR : LOOKS;
  const across = has("left") ? -1 : has("right") ? 1 : 0;
  return {
    x: across * looks.across * (mirrored ? -1 : 1),
    y: has("up") ? -looks.up : has("down") ? looks.down : 0,
  };
}

/** A look left for right: what is drawn in a picture that is turned over. */
export const turnedOver = (gaze: Gaze | undefined) =>
  gaze?.replace(/left|right/, (way) => (way === "left" ? "right" : "left")) as
    Gaze | undefined;

/** A face a story comic asks for, and where its eyes look, if it says. */
export interface ToldFace {
  mood: AnyMood;
  gaze?: Gaze;
}
/** What tells a face's textures from the others': "sad", "sad@left". */
export const faceName = ({ mood, gaze }: ToldFace) =>
  gaze ? `${mood}@${gaze}` : mood;
/** Whether every rig has this face's textures already (creature-design.ts). */
export const isEverydayFace = ({ mood, gaze }: ToldFace) =>
  !gaze && !isStoryMood(mood);

/** Each face once. */
export const facesOnce = (faces: readonly ToldFace[]) => [
  ...new Map(faces.map((face) => [faceName(face), face])).values(),
];
