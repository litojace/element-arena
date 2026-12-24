/**
 * Every sound a comic's panel can cue. A chapter's new sounds are a file of
 * their own beside this one and one line here (docs/story-comics.md).
 */
import { CHAPTER_1_CUES } from "./chapter-1";
import type { CueSpec } from "./cue";
import { COILWORKS_CUES } from "./coilworks";
import { FINALE_CUES } from "./finale";
import { GARDENS_CUES } from "./gardens";
import { HEIGHTS_CUES } from "./heights";
import { NOTE_CUES } from "./notes";
import { PEAKS_CUES } from "./peaks";
import { PLAZA_CUES } from "./plaza";
import { PROMENADE_CUES } from "./promenade";
import { SCREEN_CUES } from "./screen";
import { SHALLOWS_CUES } from "./shallows";
import { VALE_CUES } from "./vale";

/** The files, apart, so a test can see no two use one name. */
export const CUE_FILES = [
  SCREEN_CUES,
  NOTE_CUES,
  VALE_CUES,
  CHAPTER_1_CUES,
  SHALLOWS_CUES,
  GARDENS_CUES,
  HEIGHTS_CUES,
  PLAZA_CUES,
  PEAKS_CUES,
  PROMENADE_CUES,
  COILWORKS_CUES,
  FINALE_CUES,
] as const;

const ALL = {
  ...SCREEN_CUES,
  ...NOTE_CUES,
  ...VALE_CUES,
  ...CHAPTER_1_CUES,
  ...SHALLOWS_CUES,
  ...GARDENS_CUES,
  ...HEIGHTS_CUES,
  ...PLAZA_CUES,
  ...PEAKS_CUES,
  ...PROMENADE_CUES,
  ...COILWORKS_CUES,
  ...FINALE_CUES,
} satisfies Record<string, CueSpec>;

export type ComicCue = keyof typeof ALL;
export const COMIC_CUES: Readonly<Record<ComicCue, CueSpec>> = ALL;
