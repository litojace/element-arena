/**
 * The notes' colours: each wears its Keeper's element (ui/tokens.css --el-*),
 * as its light does on "Previously" (comic/hum-so-far.ts), so that no two are
 * the same; the eighth is Nature's green. As CSS writes them, and as numbers
 * for the battle's canvas.
 */
import { RAID_BOSSES } from "../../../../../packages/shared/src/raid-roster";
import { clearOnFloor } from "../floor/floor-contrast";
import { OCTAVE_NOTES } from "../../../../../packages/shared/src/story/octave";

const asNumber = (css: string) => Number.parseInt(css.slice(1), 16);

/** The Keepers' elements, by the raid roster's names, in their tokens. */
const ELEMENT_TONES: Readonly<Record<string, string>> = {
  Earth: "#c8955a",
  Water: "#4fb3ff",
  Shadow: "#8a6bff",
  Psychic: "#c47dff",
  Light: "#fff1a8",
  Fire: "#ff7a45",
  Electric: "#ffd84a",
};

/** The seven notes', DO to TI. */
export const NOTE_TONES: readonly string[] = OCTAVE_NOTES.map(
  (n) => ELEMENT_TONES[RAID_BOSSES[n.keeper].element],
);
export const NOTE_COLOURS: readonly number[] = NOTE_TONES.map(asNumber);
/** And as lines on the hall's floor, a dark one lighter so it reads there. */
export const NOTE_LINES: readonly number[] = NOTE_COLOURS.map(clearOnFloor);
/** `--el-nature` (ui/tokens.css). */
export const EIGHTH_TONE = "#7fcf6a";
export const EIGHTH_COLOUR = asNumber(EIGHTH_TONE);

/** A note's by its place on the scale: 0 is DO, 7 the eighth. */
export const noteTone = (index: number) => NOTE_TONES[index] ?? EIGHTH_TONE;
