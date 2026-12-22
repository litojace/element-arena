/**
 * Chapter 5, after its sixth stage (T6): panel 10 of
 * docs/story/chapter-5.md on claude/story-design, in two pages. The one dim
 * corner in town: under an empty bench something small hums, until Halcyra
 * comes down on it. Nobody looks.
 */
import type { Comic, ComicActor, ComicPanel } from "../comic-types";

/** On the bench's seat; it stops being dizzy as it settles. */
const HALCYRA: ComicActor = {
  who: "halcyra",
  pose: "sit",
  spot: { x: 50, bottom: 25, height: 35 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  tag: true,
  spot: { x: 30, bottom: 15, height: 42 },
};
/** Among the sleepers, wide awake. */
const WALTZ: ComicActor = {
  who: "waltz",
  pose: "idle",
  spot: { x: 88, bottom: 17, height: 29 },
};

const bench: ComicPanel = {
  backdrop: "shade",
  width: 1,
  ms: 5200,
  // Low on the bench, then up to who sits on it.
  camera: {
    from: { x: 0, y: -12, zoom: 1.34 },
    to: { x: 0, y: 0, zoom: 1.03 },
    at: 1300,
    ms: 1100,
  },
  cues: [
    { at: 300, cue: "mm", semitones: 5, cutAfter: 700 },
    { at: 1500, cue: "drip" },
  ],
  actors: [
    WALTZ,
    YOU,
    {
      ...HALCYRA,
      fall: { at: 700, ms: 300 },
      moods: [
        { at: 0, mood: "dizzy" },
        { at: 2300, mood: "normal" },
      ],
    },
  ],
  sounds: [
    {
      text: "mm~",
      x: 47,
      bottom: 20,
      tilt: -5,
      size: "soft",
      at: 300,
      until: 720,
    },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.shade.polishedDaily",
      left: 24,
      right: 18,
      top: 4,
      at: 2600,
    },
  ],
};

const shell: ComicPanel = {
  backdrop: "shade",
  width: 1,
  ms: 5200,
  camera: {
    from: { x: 0, y: 0, zoom: 1.03 },
    to: { x: -2, y: 1, zoom: 1.07 },
    ms: 5000,
  },
  cues: [{ at: 200, cue: "squeak" }],
  // To the east, where Prismell is.
  actors: [WALTZ, YOU, { ...HALCYRA, facing: "right" }],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.shade.wholeShell",
      left: 22,
      right: 10,
      top: 3,
      at: 500,
    },
    {
      who: "halcyra",
      line: "story.ch5.shade.scaredOfASmudge",
      left: 24,
      right: 8,
      top: 22,
      at: 2200,
    },
  ],
};

export const CHAPTER_5_SHADE: Comic = {
  id: "ch5.shade",
  place: { after: "c5-t6" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [
    { id: "bench", panels: [bench] },
    { id: "whole-shell", panels: [shell] },
  ],
};
