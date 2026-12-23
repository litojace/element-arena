/**
 * Panel 15a of docs/story/chapter-5.md (on claude/story-design): in the
 * dark, 5 s, no words. The note fades far off; something small tries it,
 * twice, and backs away. A page of the comic after the Keeper's stage
 * (c5-t8), which joins comics.ts with the rest of its panels.
 */
import type { ComicPage } from "../comic-types";
import { HUM_BEFORE_THE_ANSWER, KEEPER_NOTES } from "../cues/notes";

export const CHAPTER_5_IN_THE_DARK: ComicPage = {
  id: "in-the-dark",
  panels: [
    {
      backdrop: "black",
      width: 1,
      ms: 5200,
      cues: [
        {
          at: 300,
          cue: "keeperNote",
          semitones: KEEPER_NOTES.sol,
          // Far off, and still the most there is to hear: at the 0.3 of
          // chapter 2's dark page the hums would be louder than it.
          volume: 0.6,
        },
        { at: 1600, cue: "mm", volume: HUM_BEFORE_THE_ANSWER },
        { at: 3200, cue: "mm", volume: HUM_BEFORE_THE_ANSWER },
        { at: 3800, cue: "scuffle" },
      ],
      actors: [],
      sounds: [
        {
          text: { line: "story.ch5.dusk.note" },
          x: 46,
          bottom: 84,
          tilt: 3,
          size: "soft",
          at: 300,
          drift: true,
        },
        {
          text: "mm~",
          x: 46,
          bottom: 42,
          tilt: -8,
          size: "soft",
          at: 1600,
          drift: true,
        },
        // This one stays: the page is never empty. Clear of the first, which
        // stands still under Reduce motion.
        { text: "mm~", x: 53, bottom: 26, tilt: -3, size: "soft", at: 3200 },
      ],
    },
  ],
};
