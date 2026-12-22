/**
 * The end of chapter 5: home, by the fountain, in the first real night
 * (page plan: docs/story/read-through/chapter-5-english.md, `ch5.night`).
 * Somebody stands there already, with your face.
 */
import { fountainByNight } from "../backdrops/plaza-night";
import type { Comic, ComicPanel } from "../comic-types";

/** Four Keepers' jets run in their colors again; Prismell's is the fifth. */
const TUNED = ["amber", "teal", "violet", "lilac", "plain"] as const;

const home: ComicPanel = {
  backdrop: "plaza-night",
  width: 1,
  ms: 5200,
  cues: [
    { at: 0, cue: "fountain", volume: 0.6 },
    { at: 200, cue: "breeze", volume: 0.4 },
  ],
  camera: {
    from: { x: 4, y: -6, zoom: 1.2 },
    to: { x: 0, y: 0, zoom: 1.02 },
    ms: 3800,
  },
  actors: [
    {
      // At the rim, its back half to us.
      who: "you",
      echo: true,
      pose: "idle",
      facing: "up",
      spot: { x: 72.5, bottom: 15, height: 34 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "right",
      tag: true,
      walkIn: { from: -34, ms: 2900 },
      spot: { x: 24.5, bottom: 13, height: 36 },
    },
  ],
  props: fountainByNight({ jets: TUNED }),
  caption: "story.ch5.night.actualNight",
  captionAt: 700,
};

export const CHAPTER_5_NIGHT: Comic = {
  id: "ch5.night",
  place: { after: "c5-t8" },
  element: "light",
  kicker: "story.ch5.kicker",
  title: "story.ch5.title",
  pages: [{ id: "home", panels: [home] }],
};
