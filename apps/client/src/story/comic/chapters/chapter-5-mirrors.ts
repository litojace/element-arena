/**
 * Chapter 5, after its third stage (T3): panel 7 of docs/story/chapter-5.md
 * on claude/story-design, in two pages. The last mirror throws a rainbow on
 * the hedge, one of its bands gray; then the Glare swells, and it is gone
 * between the pages, so a still reader sees it come and go too.
 */
import type { Comic, ComicActor, ComicPanel } from "../comic-types";

const WALTZ: ComicActor = {
  who: "waltz",
  pose: "idle",
  glasses: { pair: "mint" },
  spot: { x: 13, bottom: 13, height: 25 },
};
/** Turned to the Atrium, as she always is now. */
const MADAME_SUNNY: ComicActor = {
  who: "madameSunny",
  pose: "idle",
  facing: "right",
  tilt: 7,
  glasses: { pair: "lilac" },
  spot: { x: 43, bottom: 13, height: 27 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "left",
  tag: true,
  glasses: { pair: "coral" },
  spot: { x: 67.5, bottom: 14, height: 34 },
};

/** Where the camera comes to rest: on the hedge, everyone still in the shot. */
const ON_THE_HEDGE = { x: 13, y: -11, zoom: 1.28 } as const;

const rainbow: ComicPanel = {
  backdrop: "mirror-garden-rainbow",
  width: 1,
  ms: 4000,
  camera: {
    from: { x: -1, y: 0, zoom: 1.03 },
    to: ON_THE_HEDGE,
    at: 500,
    ms: 1900,
  },
  actors: [
    { ...WALTZ, beats: [{ at: 2500, pose: "wave" }] },
    MADAME_SUNNY,
    YOU,
  ],
  cues: [{ at: 1900, cue: "glassChime" }],
};

const gone: ComicPanel = {
  backdrop: "mirror-garden",
  width: 1,
  ms: 3800,
  camera: { from: ON_THE_HEDGE, to: { ...ON_THE_HEDGE, zoom: 1.31 }, ms: 3600 },
  actors: [WALTZ, MADAME_SUNNY, YOU],
  cues: [{ at: 0, cue: "shimmer" }],
  bubbles: [
    {
      who: "waltz",
      line: "story.ch5.mirrors.didItGo",
      left: 5,
      right: 62,
      top: 4,
      at: 700,
    },
    {
      who: "madameSunny",
      line: "story.ch5.mirrors.hush",
      left: 46,
      right: 14,
      top: 4,
      at: 2000,
    },
  ],
};

export const CHAPTER_5_MIRRORS: Comic = {
  id: "ch5.mirrors",
  place: { after: "c5-t3" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [
    { id: "rainbow", panels: [rainbow] },
    { id: "gone", panels: [gone] },
  ],
};
