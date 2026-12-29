/** The notes as each language letters them: DO (ĐÔ, ド…) to TI, then DO. */
import { t, type MessageKey } from "../../i18n";

const NAMES = [
  "story.note.do",
  "story.note.re",
  "story.note.mi",
  "story.note.fa",
  "story.note.sol",
  "story.note.la",
  "story.note.ti",
] as const satisfies readonly MessageKey[];

/** A note's name by its place, 0 the first; the eighth is DO again. */
export const noteName = (index: number) => t(NAMES[index % NAMES.length]);
