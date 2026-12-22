/**
 * The notes' colours: each is its Keeper's element (`--el-*`, ui/tokens.css;
 * tests/unit/story-floor-client.test.ts holds them to it), as numbers for
 * the battle's canvas. The eighth is Nature's green.
 */
import { RAID_BOSSES } from "../../../../../packages/shared/src/raid-roster";
import { OCTAVE_NOTES } from "../../../../../packages/shared/src/story/octave";

export const ELEMENT_COLOURS: Readonly<Record<string, number>> = {
  Electric: 0xffd84a,
  Fire: 0xff7a45,
  Water: 0x4fb3ff,
  Light: 0xfff1a8,
  Psychic: 0xc47dff,
  Earth: 0xc8955a,
  Shadow: 0x8a6bff,
  Nature: 0x7fcf6a,
};
/** The seven notes', DO to TI. */
export const NOTE_COLOURS: readonly number[] = OCTAVE_NOTES.map(
  (n) => ELEMENT_COLOURS[RAID_BOSSES[n.keeper].element],
);
export const EIGHTH_COLOUR = ELEMENT_COLOURS.Nature;
