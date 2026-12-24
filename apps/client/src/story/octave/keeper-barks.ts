/**
 * What each Keeper says as it plays its note: a bark over its head, never
 * needed. The twins say one word each, and Fizz's is the beat.
 */
import type { MessageKey } from "../../i18n";
import { OCTAVE } from "../../../../../packages/shared/src/story/octave-game";

interface Bark {
  line: MessageKey;
  /** Which of its bodies says it. */
  body: number;
  /** Seconds after its note lit up. */
  at: number;
  /** Shown this long (ms), when it is less than a line's own time. */
  lifeMs?: number;
}
/** Said as your move ends: over before the view turns to the next Keeper. */
const BRIEF = 2300;
/** Said once you have had time to read what the note asks. */
const SOON = 1;
/** As the ribbon is fullest, a hand's time before it; Crackle, late. */
const BEAT = OCTAVE.see + OCTAVE.ribbon.full;
const BARKS: readonly (readonly Bark[])[] = [
  [
    {
      line: "story.octave.bark.do",
      body: 0,
      at: OCTAVE.see + OCTAVE.meteor.lands,
      lifeMs: BRIEF,
    },
  ],
  [{ line: "story.octave.bark.re", body: 0, at: SOON }],
  [
    {
      line: "story.octave.bark.mi",
      body: 0,
      at: OCTAVE.see + OCTAVE.lanterns.falls,
      lifeMs: BRIEF,
    },
  ],
  [{ line: "story.octave.bark.fa", body: 0, at: SOON }],
  [{ line: "story.octave.bark.sol", body: 0, at: SOON }],
  [{ line: "story.octave.bark.la", body: 0, at: SOON }],
  [
    { line: "story.octave.bark.fizz", body: 0, at: BEAT - 0.25 },
    { line: "story.octave.bark.crackle", body: 1, at: BEAT + 0.55 },
  ],
];

/** What `note`'s Keeper has said by `age` seconds after it lit up. */
export const barkAt = (note: number, age: number) =>
  BARKS[note].filter((bark) => age >= bark.at);
