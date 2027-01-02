/**
 * The thunder of chapter 7's storm. Its bolts strike all the time, far away
 * and mostly unheard (backdrops/split-storm.ts); where a page is about the
 * storm, one of them is heard, after its light: the further off, the later.
 */
import type { SheetCue } from "../soundscapes/soundscape";

/** A low roll from over the town, under what is said. */
export const farThunder = (at: number) =>
  ({ at, cue: "grumble", volume: 0.6 }) satisfies SheetCue;
