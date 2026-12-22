/**
 * Chapter 5, before its fourth stage (T4): panel 8 of
 * docs/story/chapter-5.md on claude/story-design. Halcyra lands in the
 * photo spot's frame like a statue being unveiled; the crowd gasps.
 */
import type { Comic, ComicPanel } from "../comic-types";

const panel: ComicPanel = {
  backdrop: "promenade-photo",
  width: 1,
  ms: 6200,
  // Low on the empty frame, then out to the crowd.
  camera: {
    from: { x: -10, y: -16, zoom: 1.4 },
    to: { x: -1, y: 0, zoom: 1.03 },
    at: 900,
    ms: 1500,
  },
  shake: { at: 620, strength: "light" },
  cues: [
    { at: 100, cue: "flap" },
    { at: 700, cue: "crowdGasp" },
  ],
  actors: [
    {
      who: "halcyra",
      pose: "victory",
      fall: { at: 300, ms: 320 },
      spot: { x: 57.3, bottom: 21, height: 35 },
    },
    {
      who: "lumoth",
      pose: "idle",
      facing: "right",
      glasses: { pair: "gold" },
      spot: { x: 14, bottom: 9, height: 38 },
    },
    {
      who: "gilt",
      pose: "idle",
      facing: "right",
      glasses: { pair: "mint" },
      beats: [{ at: 760, pose: "jump" }],
      spot: { x: 33, bottom: 6, height: 32 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "left",
      tag: true,
      glasses: { pair: "coral" },
      spot: { x: 84, bottom: 13, height: 41 },
    },
  ],
  sounds: [
    {
      text: "TA-DAA",
      x: 70,
      bottom: 66,
      tilt: -8,
      size: "loud",
      at: 640,
    },
  ],
  bubbles: [
    {
      who: "halcyra",
      line: "story.ch5.photo.sorryImLate",
      left: 10,
      right: 32,
      top: 3,
      at: 2300,
    },
    {
      who: "halcyra",
      line: "quips.halcyra.reach",
      left: 14,
      right: 32,
      top: 22,
      at: 3900,
    },
  ],
};

export const CHAPTER_5_PHOTO: Comic = {
  id: "ch5.photo",
  place: { before: "c5-t4" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [{ id: "ta-daa", panels: [panel] }],
};
