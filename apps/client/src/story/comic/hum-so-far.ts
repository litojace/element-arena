/**
 * The first page of every "Previously" after chapter 1 (docs/story/
 * read-through/arc.md on claude/story-read-through, A4): what the Hum is, in
 * the same words each time, and how many Keepers are back in tune, on one
 * picture with one more light each chapter. previously.ts makes the second:
 * last time.
 */
import type { MessageKey } from "../../i18n";
import { CATCH } from "./backdrops/hum";
import type { ComicPage } from "./comic-types";
import { KEEPER_NOTES } from "./cues/notes";

/** The notes the Keepers give back, in order, for the light that catches. */
const NOTES = Object.values(KEEPER_NOTES);

export interface HumSoFar {
  /** How many Keepers are back in tune as the chapter opens. */
  tuned: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  /** "Seven Keepers hold the Hum…", then the count. */
  hum: MessageKey;
  count: MessageKey;
}

export const humSoFar = ({ tuned, hum, count }: HumSoFar): ComicPage => ({
  id: "hum-so-far",
  panels: [
    {
      backdrop: `hum-${tuned}`,
      width: 1,
      ms: 4600,
      camera: {
        from: { x: 0, y: 0, zoom: 1 },
        to: { x: 0, y: 0, zoom: 1.05 },
        ms: 4600,
      },
      actors: [],
      cues: [
        {
          at: CATCH.at,
          cue: "keeperNote",
          semitones: NOTES[tuned - 1],
          volume: 0.35,
        },
      ],
      caption: hum,
      captionAt: 300,
      captionThen: { line: count, at: CATCH.at + 300 },
    },
  ],
});
