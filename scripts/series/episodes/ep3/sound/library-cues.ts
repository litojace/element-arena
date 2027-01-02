/**
 * Episode 3's music from the library, and what stays our own. Why each is
 * where it is: docs/series/episodes-3-and-4-score-plan.md.
 *
 * One theme, the everyday one, tells the film: worn out on the stairs, much
 * too fast at Coilemur's, and at its own pace for the first time when they
 * part. Cues are told by shot, so they follow the cut (plan/cut.ts).
 */
import { semitones } from "../../../sound/dsp";
import { THEMES, type LibraryCue } from "../../../sound/library";
import { cutShot } from "../plan/cut";
import { BY_THE_TOWER } from "../plan/climb";
import { ARRIVES, BADGE_CLINKS_AT, COMES_UP, SHUTS } from "../plan/moments";
import { filmedAt } from "../plan/pace";
import type { Moment } from "../plan/sounds";

export interface ShotCue extends Omit<LibraryCue, "from" | "to" | "tuned"> {
  starts: number;
  opens: Moment;
  stops: Moment;
  /** So many beats of the theme from `opens` to `stops`: it plays as much
   *  faster or slower, and higher or lower, as that needs. */
  beats?: number;
  /** Or simply this many semitones higher, and faster by as much. */
  tuned?: number;
}
/** How far a theme may be bent to fit its shots, in semitones. */
export const MOST_BENT = 4;

const timeOf = ([shot, seconds]: Moment) =>
  cutShot(shot).at + filmedAt(shot, seconds);
/** A cue on the film's clock. */
export function onTheFilm({
  opens,
  stops,
  beats,
  tuned,
  ...cue
}: ShotCue): LibraryCue {
  const from = timeOf(opens),
    to = timeOf(stops);
  if (beats === undefined) return { ...cue, from, to, tuned };
  const asWritten = (beats * 60) / THEMES[cue.theme].bpm;
  return { ...cue, from, to, tuned: 12 * Math.log2(asWritten / (to - from)) };
}

/** A tired foot every 0.275 s, and each of them falls on an eighth of it. */
const WORN_OUT = 12 * Math.log2(60 / THEMES.everyday.bpm / 2 / 0.275);

/** Scenes 1 and 2. */
export const ARRIVING: readonly ShotCue[] = [
  // Out of the door with Voltkit: the tune, worn out. After "We made it!" it
  // runs down like a tape over the empty doorway, for all to hear, and is
  // gone just before something moves in there (3b).
  {
    ...{ theme: "everyday", starts: 16, tuned: WORN_OUT },
    ...{
      opens: ["3", ARRIVES.bangs],
      stops: ["3b", COMES_UP.steps[BY_THE_TOWER ? 2 : 1]],
    },
    ...{ sinks: 2.1, levels: [[0, -7.5]] },
    swells: [
      [0, 1],
      [3.2, 1],
      [4.4, 0.6],
      [4.9, 0],
    ],
  },
  // On tiptoe from the click of the stairs' door, over to the other one: three
  // bars. The fourth would begin on the DING.
  {
    ...{ theme: "sneaking", starts: 0.615, beats: 12 },
    ...{ opens: ["8", SHUTS.slams], stops: ["10", 0.12] },
    levels: [[0, 5]],
  },
];

/** From scene 3 on. The seconds are the second sheet's; they want a look when
 *  each scene is filmed. */
export const THE_REST: readonly ShotCue[] = [
  // Coilemur's: the same tune a third faster than on the stairs, ten bars from
  // the open door to the THUNK.
  {
    ...{ theme: "everyday", starts: 16, beats: 40 },
    ...{ opens: ["13", 0.92], stops: ["18", 1.45] },
    levels: [
      [0, -7.5],
      [13, -6],
    ],
  },
  // The race, from their first look at each other until the tail has it back.
  {
    ...{ theme: "chase", starts: 0, beats: 14 },
    ...{ opens: ["24", 0.22], stops: ["27", 0.35] },
    levels: [
      [0, -10],
      [1.38, -6],
    ],
  },
  // At its own pace at last: it has the tune when they have said goodbye, the
  // whole band as the tail shoots up (55), and the badge's clink ends it.
  {
    ...{ theme: "everyday", starts: 28, beats: 16 },
    ...{ opens: ["53", 0], stops: ["56", BADGE_CLINKS_AT] },
    levels: [
      [0, -8],
      [4, -4],
    ],
  },
  // "A VISITOR!": too fast again, and too loud, until the heap slides.
  {
    ...{ theme: "everyday", starts: 32, beats: 14 },
    ...{ opens: ["59", 1.15], stops: ["60", 2.3] },
    levels: [[0, -2]],
  },
];

/** The dread plays as in episode 2: three half steps down, and without the
 *  lows, which pluck every second, like a clock. */
const DREAD = { theme: "dread", tuned: -3, above: 480 } as const;
/** Where in the theme its violin falls a half step. */
const FALLS_AT = 20.2;
/** One high violin out of nothing, which falls a half step at `falls`. */
const dread = (
  opens: Moment,
  falls: Moment,
  stops: Moment,
  swells: LibraryCue["swells"],
): ShotCue => ({
  ...{ ...DREAD, opens, stops, swells, levels: [[0, 4.2]] },
  starts: FALLS_AT - (timeOf(falls) - timeOf(opens)) * semitones(DREAD.tuned),
});
/** Dark from the moment the lights are gone. */
export const DARK: readonly ShotCue[] = [
  // By Pyranda's flame. It holds still over the five shadows (38): nothing in
  // it may point at the fifth. It falls with the thing on the pipe.
  dread(
    ["37", 0],
    ["39", 0.15],
    ["39", 0.55],
    [
      [0, 0],
      [1.2, 0.5],
      [4.2, 0.5],
      [4.6, 0.8],
    ],
  ),
  // From the badge's weight on; it falls as the eye opens, and is gone before
  // the palm.
  dread(
    ["56", 0.5],
    ["58", 0.2],
    ["58", 2.1],
    [
      [0, 0],
      [0.9, 0.4],
      [2.6, 1],
      [3.3, 0.7],
      [4.5, 0],
    ],
  ),
];

/** Our own pieces that still play, and how much louder than in
 *  plan/sounds.ts (dB). */
export const OWN_PIECES: Readonly<Record<string, number>> = {
  "ink-under-rain": 0,
  "warm-plucks": 0,
  "music-box": 0,
  "ink-whole": 0,
  "dark-note": 0,
  "tune-ends": 0,
};
