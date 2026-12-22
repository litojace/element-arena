/**
 * Chapter 5's goodbyes, before the Sun Atrium's doors on the first real
 * evening (page plan: docs/story/read-through/chapter-5-english.md,
 * `ch5.dusk`), and the photo everyone is in.
 */
import type { Comic, ComicActor, ComicPanel } from "../comic-types";

/** Someone in the photo, as the shutter caught them. */
const caught = (
  who: ComicActor["who"],
  x: number,
  bottom: number,
  height: number,
  how: Partial<ComicActor> = {},
): ComicActor => ({
  who,
  pose: "idle",
  facing: "down",
  mood: "happy",
  spot: { x, bottom, height },
  ...how,
});

/** The photo: Gilt took it, so everyone but Gilt is in it. */
const thePhoto: ComicPanel = {
  backdrop: "atrium-front-photo",
  photo: true,
  width: 1,
  ms: 3200,
  cues: [{ at: 0, cue: "shutters", volume: 0.8 }],
  camera: {
    from: { x: 0, y: 0, zoom: 1.04 },
    to: { x: 0, y: 0, zoom: 1.04 },
    ms: 1,
  },
  actors: [
    // On the steps behind them all.
    caught("prismell", 50, 34, 58.5),
    caught("lumoth", 33, 25, 35),
    caught("madameSunny", 66.5, 25, 31),
    caught("waltz", 75.5, 21.5, 28),
    caught("trinket", 23, 21, 25),
    // Late: still coming in at the edge.
    caught("halcyra", 93.5, 27, 40, {
      pose: "run",
      facing: "left",
      mood: "normal",
      floats: 5,
    }),
    caught("sunbara", 39.5, 19, 28, { pose: "sit" }),
    caught("flash", 60, 19, 23),
    caught("you", 50, 18.5, 27),
  ],
  caption: "story.ch5.dusk.cameOut",
  captionAt: 1500,
};

export const CHAPTER_5_DUSK: Comic = {
  id: "ch5.dusk",
  place: { after: "c5-t8" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [{ id: "the-photo", panels: [thePhoto] }],
};
