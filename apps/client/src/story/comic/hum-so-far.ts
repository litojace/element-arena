/**
 * The first page of every "Previously" after chapter 1 (docs/story/
 * read-through/arc.md on claude/story-read-through, A4): what the Hum is, in
 * the same words each time, and how many Keepers are back in tune, on one
 * picture with one more light each chapter. previously.ts makes the second:
 * last time. The same picture says a note is back, near a chapter's end.
 */
import type { MessageKey } from "../../i18n";
import { CATCH } from "./backdrops/hum";
import type { ComicPage, ComicPanel } from "./comic-types";
import { KEEPER_NOTES } from "./cues/notes";

/** The notes the Keepers give back, in order, for the light that catches. */
const NOTES = Object.values(KEEPER_NOTES);
const MS = 4600;

/** How many Keepers are back in tune (7: all of them). */
type Tuned = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface HumSoFar {
  /** How many are back in tune as the chapter opens (7: the finale). */
  tuned: Tuned;
  /**
   * "Seven Keepers hold the Hum…"; the count, as the newest light catches;
   * and, once the hunt is on, a line about the wrong note.
   */
  lines: readonly [MessageKey, MessageKey, MessageKey?];
}

/** When the line about the newest light comes up: just after it catches. */
const CAUGHT = CATCH.at + 300;

/** The thread with `tuned` lights on it, the newest catching as you look. */
const lights = (
  id: string,
  tuned: Tuned,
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
  return lights("hum-so-far", tuned, {
    caption: hum,
    captionAt: 300,
    captionThen: [
      { line: count, at: CAUGHT },
      ...(hunt ? [{ line: hunt, at: CATCH.at + 2300 }] : []),
    ],
  });
};

/**
 * Right after a healed Keeper's note is heard: the chapter's own light
 * catches, and one line says whose note is back and how many are to go.
 */
export const noteBack = (chapter: Tuned, line: MessageKey): ComicPage =>
  lights("note-back", chapter, { caption: line, captionAt: CAUGHT });
