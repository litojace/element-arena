/**
 * Chapter 4, panel 6a: the edge of Pillow Port, the side stage's own stop.
 * The good dreams have drifted over it, and go down one by one.
 */
import type { Comic, PictureProp } from "../comic-types";

/** The lost dreams, in the order they sink: which, where each has got to. */
const LOST: readonly [string, number, number, number, number][] = [
  ["stars", 64.6, 19, 10, 0],
  ["moon", 69.6, 25.5, 12, 350],
  ["tree", 60.2, 31, 13.5, 600],
  ["home", 66.4, 42, 15, 900],
  ["sheep", 57.6, 47, 16.5, 1150],
];
/** The first one down doesn't make it. */
const lost: PictureProp[] = LOST.map(([of, x, bottom, height, at], i) => ({
  picture: `heights-lost-${of}`,
  layer: "mid",
  spot: { x, bottom, height },
  motion: { kind: i ? "sink" : "pop", at },
}));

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
          ms: 4400,
          // "Wind; one small, sad pop."
          cues: [
            { at: 100, cue: "breeze" },
            { at: 3150, cue: "pop", volume: 0.6 },
          ],
          camera: {
            from: { x: 2, y: 12, zoom: 1.25 },
            to: { x: -4, y: -4, zoom: 1.25 },
            at: 1600,
            ms: 2000,
          },
          actors: [
            {
              // Asleep on its feet, its bell in its paw.
              who: "dew",
              pose: "idle",
              asleep: true,
              layer: "mid",
              tilt: 7,
              spot: { x: 35, bottom: 31.2, height: 17.5 },
            },
            {
              // On the very edge, leaning out.
              who: "astrabun",
              pose: "idle",
              facing: "right",
              mood: "normal",
              layer: "mid",
              tilt: 13,
              // (Its shade is painted: it stops where the turf does.)
              noShadow: true,
              spot: { x: 48.2, bottom: 43.6, height: 22.5 },
            },
          ],
          props: [
            {
              picture: "heights-whirl",
              layer: "mid",
              spot: { x: 64.7, bottom: 7.4, height: 91 },
              motion: { kind: "whirl", at: 0 },
            },
            ...lost,
            {
              picture: "heights-hand-bell",
              layer: "mid",
              front: true,
              spot: { x: 33.45, bottom: 33.2, height: 6.4 },
            },
          ],
          bubbles: [
            {
              who: "dew",
              line: "story.ch4.edge.goodDreams",
              left: 3,
              right: 62,
              top: 4,
              at: 600,
            },
            {
              who: "dew",
              line: "story.ch4.edge.gettingAway",
              left: 3,
              right: 62,
              top: 16,
              at: 1600,
            },
            {
              who: "astrabun",
              line: "story.ch4.edge.dontLook",
              left: 47,
              right: 3,
              top: 6,
              at: 2800,
            },
          ],
        },
      ],
    },
  ],
};
