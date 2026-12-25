/**
 * Chapter 4, panel 6a: the edge of Pillow Port, the side stage's own stop.
 * The good dreams have drifted over it, and go down one by one, with Echoes
 * after them; and after the stage, all five are back.
 */
import type { Comic, ComicActor, PictureProp } from "../comic-types";

/** The lost dreams, in the order they sink: which, where each has got to. */
const LOST: readonly [string, number, number, number, number][] = [
  ["stars", 64.6, 19, 10, 0],
  ["moon", 69.6, 25.5, 12, 350],
  ["tree", 60.2, 31, 13.5, 600],
  ["home", 66.4, 42, 15, 900],
  ["sheep", 57.6, 47, 16.5, 1150],
];
const lost: PictureProp[] = LOST.map(([of, x, bottom, height, at]) => ({
  picture: `heights-lost-${of}`,
  layer: "mid",
  spot: { x, bottom, height },
  motion: { kind: "sink", at },
}));

const dew: ComicActor = {
  // Asleep on its feet, its bell in its paw.
  who: "dew",
  pose: "idle",
  asleep: true,
  layer: "mid",
  tilt: 7,
  on: "the edge",
  spot: { x: 35, bottom: 33.2, height: 17.5 },
};
const leaningOut: ComicActor = {
  // On the very edge, leaning out.
  who: "astrabun",
  pose: "idle",
  facing: "right",
  mood: "normal",
  layer: "mid",
  tilt: 13,
  // (It stops where the turf does.)
  noShadow: "painted",
  spot: { x: 48.2, bottom: 43.6, height: 22.5 },
};
/** You, a step back from the edge on the grass, beside Astrabun. */
const youBeside = (facing: ComicActor["facing"]): ComicActor => ({
  who: "you",
  pose: "idle",
  facing,
  mood: "normal",
  layer: "mid",
  spot: { x: 42.6, bottom: leaningOut.spot.bottom, height: 22.5 },
});
const itsBell: PictureProp = {
  picture: "heights-hand-bell",
  layer: "mid",
  front: true,
  spot: { x: 33.45, bottom: 35.2, height: 6.4 },
};
const whirl: PictureProp = {
  picture: "heights-whirl",
  layer: "mid",
  spot: { x: 64.7, bottom: 7.4, height: 91 },
  motion: { kind: "whirl", at: 0 },
};
/** Echoes, small, out over the clouds, on their way after the dreams. */
const anEcho = (
  who: ComicActor["who"],
  facing: ComicActor["facing"],
  spot: ComicActor["spot"],
): ComicActor => ({
  who,
  pose: "idle",
  facing,
  echo: true,
  afloat: true,
  noShadow: "in the air",
  layer: "mid",
  spot,
});
const afterThem = [
  {
    ...anEcho("lumoth", "right", { x: 58, bottom: 36.5, height: 12 }),
    mood: "focus" as const,
  },
  // (Its own look from the side is stern as it is: "focus" would draw its
  // brow up on its gem.)
  anEcho("halcyra", "left", { x: 66.5, bottom: 49, height: 12 }),
];
/** Where the camera ends up: down after the dreams. */
const OVER_THE_EDGE = { x: 1, y: 7, zoom: 1.25 };

export const CHAPTER_4_EDGE: Comic = {
  id: "ch4.edge",
  place: { before: "c4-s1" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.edge.title",
  pages: [
    {
      id: "dont-look-down",
      panels: [
        {
          // Panel 6a · medium · high angle · 4 s: over the edge, then down
          // after the dreams.
          backdrop: "heights-edge",
          width: 1,
          ms: 5400,
          cues: [{ at: 100, cue: "breeze" }],
          camera: {
            from: { x: 5, y: 12, zoom: 1.25 },
            to: OVER_THE_EDGE,
            at: 300,
            ms: 1900,
          },
          actors: [dew, youBeside("right"), leaningOut],
          props: [whirl, ...lost, itsBell],
          caption: "story.ch4.edge.dew",
          captionAt: 200,
          // Past the tree, on the pale clouds.
          captionLeft: 33,
          captionRight: 2,
          captionTop: 1.5,
          captionInk: true,
          bubbles: [
            {
              who: "dew",
              line: "story.ch4.edge.goodDreams",
              left: 3,
              right: 62,
              top: 20,
              at: 1700,
            },
            {
              who: "dew",
              line: "story.ch4.edge.gettingAway",
              left: 14,
              right: 50,
              top: 26,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      // Down there with them; and why it can't wait: something is after them.
      id: "bring-them-back",
      panels: [
        {
          backdrop: "heights-edge",
          width: 1,
          ms: 7200,
          cues: [{ at: 100, cue: "breeze" }],
          camera: {
            from: OVER_THE_EDGE,
            to: { x: 6, y: 7, zoom: 1.35 },
            ms: 2000,
          },
          actors: [
            ...afterThem,
            dew,
            youBeside("left"),
            { ...leaningOut, facing: "left" },
          ],
          props: [
            whirl,
            // All of them still there, small and far down now.
            ...LOST.map(([of, x, bottom, height]): PictureProp => ({
              picture: `heights-lost-${of}`,
              layer: "mid",
              spot: {
                x: 64.7 + (x - 64.7) * 0.6,
                bottom: 18 + (bottom - 18) * 0.5,
                height: height * 0.55,
              },
            })),
            itsBell,
          ],
          bubbles: [
            {
              who: "dew",
              line: "story.ch4.edge.echoesToo",
              left: 2,
              right: 58,
              top: 4,
              at: 1500,
            },
            {
              who: "dew",
              line: "story.ch4.edge.bringBack",
              left: 14,
              right: 54,
              top: 34,
              at: 3600,
            },
            {
              who: "astrabun",
              line: "story.ch4.edge.dontLook",
              left: 47,
              right: 3,
              top: 4,
              at: 5300,
            },
          ],
        },
      ],
    },
  ],
};

/** After the side stage: all five round it, safe on the turf. */
export const CHAPTER_4_BACK_AGAIN: Comic = {
  id: "ch4.back-again",
  place: { after: "c4-s1" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.edge.backTitle",
  pages: [
    {
      id: "all-five",
      panels: [
        {
          backdrop: "heights-edge",
          width: 1,
          ms: 4200,
          cues: [
            { at: 100, cue: "breeze" },
            { at: 700, cue: "chime", volume: 0.4 },
          ],
          camera: {
            from: { x: 14, y: 2, zoom: 1.4 },
            to: { x: 16, y: 3, zoom: 1.5 },
            ms: 3800,
          },
          actors: [
            dew,
            youBeside("left"),
            { ...leaningOut, facing: "left", tilt: 0, mood: "happy" },
          ],
          props: [
            whirl,
            ...(
              [
                ["stars", 24.4, 39, 12],
                ["moon", 27.4, 54, 13],
                ["tree", 40.8, 68.5, 12],
                ["home", 46.4, 66, 11],
                ["sheep", 39.6, 28.5, 11],
              ] as const
            ).map(([of, x, bottom, height]): PictureProp => ({
              picture: `heights-lost-${of}`,
              layer: "mid",
              front: true,
              afloat: true,
              spot: { x, bottom, height },
            })),
            itsBell,
          ],
          bubbles: [
            {
              who: "dew",
              line: "story.ch4.edge.allFive",
              left: 6,
              right: 26,
              top: 4,
              at: 700,
            },
          ],
        },
      ],
    },
  ],
};
