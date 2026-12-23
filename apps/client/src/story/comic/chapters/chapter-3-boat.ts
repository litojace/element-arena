/**
 * After its Keeper (docs/story/read-through/chapter-3-english.md on
 * claude/story-read-through): every lantern lit, and Tidefin exactly where
 * we left it, so long ago that a spider has moved in. One of its two oars
 * has something to say.
 */
import type { Comic, ComicActor, ComicPanel } from "../comic-types";

/** Down at the jetty, near the water. */
const AT_THE_JETTY = {
  backdrop: "gardens-wide-lit",
  width: 1,
  camera: {
    from: { x: 24, y: -34, zoom: 1.75 },
    to: { x: 24, y: -35, zoom: 1.8 },
    ms: 4000,
  },
} satisfies Partial<ComicPanel>;

const BOAT = { x: 24, bottom: 2.5, height: 21 };
const boat: NonNullable<ComicPanel["props"]> = [
  { picture: "gardens-boat-far", spot: BOAT },
  { picture: "gardens-boat-near", front: true, spot: BOAT },
];

const tidefin = {
  who: "tidefin",
  pose: "sit",
  facing: "down",
  noShadow: "behind a thing",
  on: "the boat",
  spot: { x: 27.4, bottom: 10, height: 21 },
} satisfies ComicActor;

/** Its real oar, stood up beside it; the web hangs between the two. */
const oar = {
  picture: "gardens-oar",
  spot: { x: 32, bottom: 6, height: 33 },
  tilt: 4,
};
const web = {
  picture: "gardens-web",
  spot: { x: 30.2, bottom: 21.5, height: 14 },
};
/** Shadopus in the boat, where its other oar was. */
const shadopus = {
  who: "shadopus",
  pose: "sit",
  facing: "right",
  noShadow: "behind a thing",
  on: "the boat",
  spot: { x: 19, bottom: 10, height: 20 },
} satisfies ComicActor;
/** The other one, for as long as anybody took it for an oar. */
const OTHER = { x: 18, bottom: 6, height: 33 };
const TURNS = { at: 700, over: 500 };

export const CHAPTER_3_BOAT: Comic = {
  id: "ch3.boat",
  place: { after: "c3-t8" },
  element: "shadow",
  kicker: "story.ch3.kicker",
  title: "story.ch3.boat.title",
  pages: [
    {
      // Medium · eye level: it said it would wait.
      id: "it-waited",
      panels: [
        {
          ...AT_THE_JETTY,
          ms: 3600,
          props: [
            ...boat,
            { picture: "gardens-oar", spot: OTHER, tilt: -4 },
            oar,
            web,
          ],
          actors: [{ ...tidefin, beats: [{ at: 1500, pose: "blink" }] }],
          cues: [
            { at: 0, cue: "lap", volume: 0.5 },
            { at: 900, cue: "creak", volume: 0.4 },
          ],
          bubbles: [
            {
              who: "tidefin",
              line: "story.ch3.boat.waited",
              left: 24,
              right: 26,
              top: 7,
              at: 900,
            },
          ],
        },
      ],
    },
    {
      // The same boat, and its other oar.
      id: "the-other-oar",
      panels: [
        {
          ...AT_THE_JETTY,
          ms: 4600,
          props: [
            ...boat,
            {
              picture: "gardens-oar",
              spot: OTHER,
              tilt: -4,
              until: 300,
              over: 300,
              // (With Reduce motion too, or Shadopus was no oar anyone saw.)
              always: true,
            },
            {
              picture: "gardens-oar-ink",
              spot: OTHER,
              tilt: -4,
              at: 200,
              until: TURNS.at + 100,
              over: 300,
              always: true,
            },
            oar,
            web,
          ],
          puffs: [
            {
              of: "steam",
              x: OTHER.x,
              bottom: 8,
              size: 26,
              at: TURNS.at - 100,
              ms: 900,
              front: true,
            },
          ],
          actors: [
            {
              ...shadopus,
              mood: "happy",
              comes: { at: TURNS.at, ms: TURNS.over },
            },
            {
              ...tidefin,
              turns: [{ at: 1300, facing: "left" }],
              mood: "normal",
              moods: [{ at: 1300, mood: "dizzy" }],
            },
          ],
          cues: [
            { at: TURNS.at, cue: "wetPop" },
            { at: 2600, cue: "lap", volume: 0.5 },
          ],
          bubbles: [
            {
              who: "shadopus",
              line: "story.ch3.boat.otherOar",
              left: 4,
              right: 60,
              top: 10,
              at: 1300,
            },
          ],
        },
      ],
    },
    {
      // Medium · from the planks: what it was all for.
      id: "a-gardener",
      panels: [
        {
          ...AT_THE_JETTY,
          ms: 4600,
          props: [...boat, oar, web],
          actors: [
            shadopus,
            { ...tidefin, facing: "right" },
            {
              who: "duskveil",
              pose: "idle",
              facing: "left",
              spot: { x: 38, bottom: 12, height: 23 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "left",
              spot: { x: 45, bottom: 12, height: 22 },
            },
          ],
          cues: [{ at: 200, cue: "lap", volume: 0.5 }],
          bubbles: [
            {
              who: "tidefin",
              line: "story.ch3.boat.didYouFind",
              left: 18,
              right: 54,
              top: 5,
              at: 500,
            },
            {
              who: "duskveil",
              line: "story.ch3.boat.aGardener",
              left: 48,
              right: 9,
              top: 14,
              at: 2100,
            },
          ],
        },
      ],
    },
    {
      // Close · eye level: what it can do about that.
      id: "keep-looking",
      panels: [
        {
          ...AT_THE_JETTY,
          ms: 3200,
          camera: {
            from: { x: 27, y: -39, zoom: 2 },
            to: { x: 27, y: -40, zoom: 2.06 },
            ms: 3000,
          },
          props: [...boat, oar, web],
          actors: [shadopus, { ...tidefin, facing: "right", mood: "happy" }],
          cues: [{ at: 200, cue: "lap", volume: 0.5 }],
          bubbles: [
            {
              who: "tidefin",
              line: "story.ch3.boat.keepLooking",
              left: 40,
              right: 14,
              top: 8,
              at: 600,
            },
          ],
        },
      ],
    },
  ],
};
