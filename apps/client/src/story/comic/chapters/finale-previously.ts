/**
 * The finale's "Previously" (docs/story/read-through/finale.md, F1, on
 * claude/story-read-through): the Hum with all seven back in tune, which
 * still sounds wrong; then chapter 7's map, its light under the Vale, and
 * why eleven went north and eighteen are on the road.
 */
import { HUM_TRUE } from "../cues/pitches";
import type { ComicPage } from "../comic-types";
import { humSoFar } from "../hum-so-far";

export const FINALE_PREVIOUSLY: readonly ComicPage[] = [
  humSoFar({
    tuned: 7,
    lines: [
      "story.finale.previously.hum",
      "story.finale.previously.count",
      "story.finale.previously.stillWrong",
    ],
  }),
  {
    id: "where-you-started",
    panels: [
      {
        // The way back lights at 2.2 s and the Vale at 3 s (backdrops/map.ts).
        backdrop: "map-night",
        width: 1,
        ms: 7600,
        cues: [{ at: 3000, cue: "hum", volume: 0.8, semitones: HUM_TRUE }],
        camera: {
          from: { x: 0, y: 0, zoom: 1.02 },
          to: { x: 4, y: 5, zoom: 1.1 },
          at: 1800,
          ms: 3000,
        },
        actors: [],
        caption: "story.finale.previously.answered",
        captionAt: 600,
        captionThen: [{ line: "story.finale.previously.everybody", at: 4800 }],
      },
    ],
  },
];
