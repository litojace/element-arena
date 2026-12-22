/**
 * The notes' colours: each wears its Keeper's own, from the raid roster, as
 * it does on the Plaza and the map; the eighth is Nature's green. As CSS
 * writes them, and as numbers for the battle's canvas.
 */
import { RAID_BOSSES } from "../../../../../packages/shared/src/raid-roster";
import { OCTAVE_NOTES } from "../../../../../packages/shared/src/story/octave";

const asNumber = (css: string) => Number.parseInt(css.slice(1), 16);

/** The seven notes', DO to TI. */
export const NOTE_TONES: readonly string[] = OCTAVE_NOTES.map(
  (n) => RAID_BOSSES[n.keeper].color,
);
export const NOTE_COLOURS: readonly number[] = NOTE_TONES.map(asNumber);
/** `--el-nature` (ui/tokens.css). */
export const EIGHTH_TONE = "#7fcf6a";
export const EIGHTH_COLOUR = asNumber(EIGHTH_TONE);

/** A note's by its place on the scale: 0 is DO, 7 the eighth. */
export const noteTone = (index: number) => NOTE_TONES[index] ?? EIGHTH_TONE;
