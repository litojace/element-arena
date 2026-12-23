/**
 * The first page of every "Previously" after chapter 1 (docs/story/
 * read-through/arc.md on claude/story-read-through, A4): what the Hum is, in
 * the same words each time, and how many Keepers are back in tune, on one
 * picture with one more light each chapter. previously.ts makes the second:
 * last time.
 */
import type { MessageKey } from "../../i18n";
import { CATCH } from "./backdrops/hum";
import type { ComicPage, ComicPanel } from "./comic-types";
import { KEEPER_NOTES } from "./cues/notes";

/** The notes the Keepers give back, in order, for the light that catches. */
const NOTES = Object.values(KEEPER_NOTES);
const MS = 4600;

export interface HumSoFar {
  /** How many Keepers are back in tune as the chapter opens (7: the finale). */
  tuned: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  /**
   * "Seven Keepers hold the Hum…"; the count, as the newest light catches;
   * and, once the hunt is on, a line about the wrong note.
   */
  lines: readonly [MessageKey, MessageKey, MessageKey?];
}

/** The seven lights, the newest of `tuned` catching, and the page's words. */
const sevenLights = (
  id: string,
  tuned: HumSoFar["tuned"],
  words: Pick<ComicPanel, "caption" | "captionAt" | "captionThen">,
): ComicPage => ({
  id,
  panels: [
    {
      backdrop: `hum-${tuned}`,
      width: 1,
      ms: MS,
      camera: {
        from: { x: 0, y: 0, zoom: 1 },
        to: { x: 0, y: 0, zoom: 1.05 },
        ms: MS,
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
      ...words,
    },
  ],
});

export const humSoFar = ({ tuned, lines }: HumSoFar): ComicPage => {
  const [hum, count, hunt] = lines;
  return sevenLights("hum-so-far", tuned, {
    caption: hum,
    captionAt: 300,
    captionThen: [
      { line: count, at: CATCH.at + 300 },
      ...(hunt ? [{ line: hunt, at: CATCH.at + 2300 }] : []),
    ],
  });
};

/**
 * After a chapter's Keeper is back in tune: its light catches, and one line
 * says whose note is back and how many are to go. `tuned` counts it.
 */
export const noteBack = ({
  tuned,
  line,
}: {
  tuned: HumSoFar["tuned"];
  line: MessageKey;
}): ComicPage =>
  sevenLights("note-back", tuned, {
    caption: line,
    captionAt: CATCH.at + 300,
  });
