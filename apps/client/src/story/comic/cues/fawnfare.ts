/**
 * What Fawnfare says, one cue a place: it is a hum hidden in a panel's corner
 * from chapter 2 on, and nobody else's. Each has its own feeling and its own
 * take at its own pitch, so a panel gives no `semitones` and no `cutAfter`:
 * where it stops, the take stops.
 */
import { fromDb } from "../../../sfx-recipes";
import type { SoundId } from "../../../sounds/sound-files";
import type { CueSpec } from "./cue";

/** What is heard behind the page stays down a moment after it (ms). */
const AFTER = 380;

/** How loud it is (dB): hidden, or singing where everybody can hear it. */
const HIDDEN = -21;
const OUT_LOUD = -9.2;

/** A take on a note (Hz) for so long (ms); others of the same, if any. */
const says = (
  recording: SoundId,
  hz: number,
  ms: number,
  { takes, db = HIDDEN }: { takes?: readonly SoundId[]; db?: number } = {},
): CueSpec => ({
  recording,
  ...(takes && { takes }),
  clear: ms + AFTER,
  recipe: {
    gain: fromDb(db),
    layers: [
      {
        tone: "triangle",
        from: hz,
        to: hz,
        length: ms / 1000,
        attack: Math.min(0.08, ms / 4000),
        hold: ms / 2000,
        level: 0.2,
        wobble: { rate: 8, depth: 0.02 },
      },
    ],
  },
});

export const FAWNFARE_CUES = {
  // Chapter 2, in the dark: a first try, and it stops. Then once more.
  fawnStarts: says("story-fawn-starts", 466, 330),
  fawnStartsAgain: says("story-fawn-starts-again", 476, 860),
  // Chapter 3: it feels for the note, comes nearer, and gets it far too loud.
  fawnMisses: says("story-fawn-misses", 539, 740),
  fawnCloser: says("story-fawn-closer", 605, 580),
  fawnGotIt: says("story-fawn-got-it", 1210, 440),
  // Chapter 4: it knows how, and likes it. Then voices, and it breaks off.
  fawnPleased: says("story-fawn-pleased", 480, 860, {
    takes: ["story-fawn-pleased-2"],
  }),
  fawnBreaksOff: says("story-fawn-breaks-off", 480, 440),
  fawnBehindTheNest: says("story-fawn-behind-the-nest", 480, 860),
  // Chapter 5: under the bench. That night: is anybody there?
  fawnHides: says("story-fawn-hides", 641, 670),
  fawnChecks: says("story-fawn-checks", 480, 810),
  fawnChecksAgain: says("story-fawn-checks-again", 480, 670),
  // Chapter 6, in the wall.
  fawnInTheWall: says("story-fawn-in-the-wall", 807, 700),
  // Chapter 7, in the rail: heard, cut off, and shrinking from who heard it.
  fawnInTheRail: says("story-fawn-in-the-rail", 480, 860),
  fawnCutOff: says("story-fawn-cut-off", 480, 370),
  fawnHearsThem: says("story-fawn-hears-them", 480, 1110),
  // The night it answers (`answer`, coilworks.ts).
  fawnStopsItself: says("story-fawn-stops-itself", 480, 280),
  fawnCantHelpIt: says("story-fawn-cant-help-it", 480, 860),
  // The finale: out between two hooves; a hiccup; hm?; to itself; HMMM!
  fawnSlipsOut: says("story-fawn-slips-out", 480, 860),
  fawnHic: says("story-fawn-hic", 641, 190, { takes: ["story-fawn-hic-2"] }),
  fawnAsks: says("story-fawn-asks", 605, 440),
  fawnToItself: says("story-fawn-to-itself", 605, 740),
  fawnLovesIt: says("story-fawn-loves-it", 605, 880),
  // Everybody sits down, and it hums.
  fawnSits: says("story-fawn-sits", 523, 950, {
    takes: ["story-fawn-sits-2"],
    db: OUT_LOUD,
  }),
  // The last page: somebody new.
  fawnTipsItsHead: says("story-fawn-tips-its-head", 480, 860),
  // The Octave: it tries each Keeper's note, flat, a little less so each time.
  fawnTriesDo: says("story-fawn-tries-do", 500, 950, { db: OUT_LOUD }),
  fawnTriesRe: says("story-fawn-tries-re", 565, 950, { db: OUT_LOUD }),
  fawnTriesMi: says("story-fawn-tries-mi", 640, 950, { db: OUT_LOUD }),
  fawnTriesFa: says("story-fawn-tries-fa", 683, 950, { db: OUT_LOUD }),
  fawnTriesSol: says("story-fawn-tries-sol", 771, 950, { db: OUT_LOUD }),
  fawnTriesLa: says("story-fawn-tries-la", 871, 950, { db: OUT_LOUD }),
  fawnTriesTi: says("story-fawn-tries-ti", 983, 950, { db: OUT_LOUD }),
} satisfies Record<string, CueSpec>;
