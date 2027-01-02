/**
 * Every sound a comic's panel can cue. A chapter's new sounds are a file of
 * their own beside this one and one line here (docs/story-comics.md).
 */
import { CHAPTER_1_CUES } from "./chapter-1";
import { QUAKE_CUES } from "./quakes";
import { COILWORKS_CUES } from "./coilworks";
import { FAWNFARE_CUES } from "./fawnfare";
import { GESTURE_CUES } from "./gestures";
import { KEEPER_CUES } from "./keepers";
import { SONG_CUES } from "./song";
import { FINALE_CUES } from "./finale";
import type { CueSpec } from "./cue";
import { FOLEY_CUES } from "./foley";
import { GARDENS_CUES } from "./gardens";
import { HEIGHTS_CUES } from "./heights";
import { MOMENT_CUES } from "./moments";
import { NOTE_CUES } from "./notes";
import { PLAZA_CUES } from "./plaza";
import { PEAKS_CUES } from "./peaks";
import { PREMIERE_CUES } from "./premiere";
import { PROMENADE_CUES } from "./promenade";
import { SCREEN_CUES } from "./screen";
import { SHALLOWS_CUES } from "./shallows";
import { STONE_CUES } from "./stone";
import { VALE_CUES } from "./vale";

/** The files, apart, so a test can see no two use one name. */
export const CUE_FILES = [
  SCREEN_CUES,
  NOTE_CUES,
  VALE_CUES,
  SHALLOWS_CUES,
  GARDENS_CUES,
  HEIGHTS_CUES,
  PLAZA_CUES,
  CHAPTER_1_CUES,
  QUAKE_CUES,
  STONE_CUES,
  FOLEY_CUES,
  PREMIERE_CUES,
  PROMENADE_CUES,
  PEAKS_CUES,
  COILWORKS_CUES,
  FAWNFARE_CUES,
  KEEPER_CUES,
  SONG_CUES,
  FINALE_CUES,
  MOMENT_CUES,
  GESTURE_CUES,
] as const;

const ALL = {
  ...SCREEN_CUES,
  ...NOTE_CUES,
  ...VALE_CUES,
  ...SHALLOWS_CUES,
  ...GARDENS_CUES,
  ...HEIGHTS_CUES,
  ...PLAZA_CUES,
  ...CHAPTER_1_CUES,
  ...QUAKE_CUES,
  ...STONE_CUES,
  ...FOLEY_CUES,
  ...PREMIERE_CUES,
  ...PROMENADE_CUES,
  ...PEAKS_CUES,
  ...COILWORKS_CUES,
  ...FAWNFARE_CUES,
  ...KEEPER_CUES,
  ...SONG_CUES,
  ...FINALE_CUES,
  ...MOMENT_CUES,
  ...GESTURE_CUES,
} satisfies Record<string, CueSpec>;

export type ComicCue = keyof typeof ALL;
export const COMIC_CUES: Readonly<Record<ComicCue, CueSpec>> = ALL;
