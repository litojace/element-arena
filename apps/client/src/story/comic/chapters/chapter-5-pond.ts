/**
 * Chapter 5, after its second stage (T2): panel 6 of docs/story/chapter-5.md
 * on claude/story-design, in two pages. From above, Sunbara lies on its back
 * in a lily pond in the full Glare: the only creature in town without
 * sunglasses.
 */
import type { Comic, ComicActor, ComicPanel, ComicProp } from "../comic-types";

/** On its back, its head to the left, eyes shut, going up and down. */
const SUNBARA: ComicActor = {
  who: "sunbara",
  pose: "idle",
  mood: "happy",
  tilt: -82,
  afloat: true,
  noShadow: true,
  spot: { x: 50, bottom: 19, height: 27 },
};
/** Its shade and rings, and the water over its edge (GARDEN_BOXES, of 900 high). */
const WATER: ComicProp[] = [
  {
    picture: "mirror-garden-float-rings",
    spot: { x: 50, bottom: 8.3, height: 44.4 },
  },
  {
    picture: "mirror-garden-float-lap",
    front: true,
    spot: { x: 50, bottom: 13.8, height: 8.9 },
  },
];

/** On the bank behind, looking down at it. */
const LUMOTH: ComicActor = {
  who: "lumoth",
  pose: "idle",
  glasses: { pair: "gold" },
  spot: { x: 17, bottom: 60, height: 27 },
};
const YOU: ComicActor = {
  who: "you",
  pose: "idle",
  tag: true,
  glasses: { pair: "coral" },
  spot: { x: 83, bottom: 60, height: 29 },
};

const pond: ComicPanel = {
  backdrop: "mirror-garden-pond",
  width: 1,
  ms: 3400,
  camera: {
    from: { x: 0, y: -2, zoom: 1.14 },
    to: { x: 0, y: -1, zoom: 1.06 },
    ms: 3400,
  },
  actors: [LUMOTH, YOU, SUNBARA],
  props: WATER,
};

/** Two Echoes have just popped: their rings fade on the water. */
const ring = (x: number, bottom: number, at: number): ComicProp => ({
  picture: "mirror-garden-echo-ring",
  spot: { x, bottom, height: 9 },
  motion: { kind: "fade", at },
});

export const CHAPTER_5_POND: Comic = {
  id: "ch5.pond",
  place: { after: "c5-t2" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [
    {
      id: "friend",
      panels: [
        {
          ...pond,
          props: [...WATER, ring(25, 30, 300), ring(75, 24, 900)],
          cues: [{ at: 1000, cue: "frog", volume: 0.6 }],
          bubbles: [
            {
              who: "sunbara",
              line: "quips.sunbara.friend",
              left: 30,
              right: 30,
              top: 4,
              at: 800,
            },
          ],
        },
      ],
    },
    {
      id: "lonely",
      panels: [
        {
          ...pond,
          ms: 4600,
          camera: {
            from: { x: 0, y: -1, zoom: 1.06 },
            to: { x: 0, y: 0, zoom: 1.01 },
            ms: 4200,
          },
          cues: [{ at: 3400, cue: "sigh" }],
          bubbles: [
            {
              who: "sunbara",
              line: "story.ch5.pond.hiding",
              left: 30,
              right: 32,
              top: 3,
              at: 400,
            },
            {
              who: "sunbara",
              line: "story.ch5.pond.lonely",
              left: 34,
              right: 30,
              top: 24,
              at: 2000,
            },
          ],
        },
      ],
    },
  ],
};
