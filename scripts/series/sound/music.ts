/** The pieces of the series, by name, and how one is played for its cue. */
import type { MusicCue, Stretch } from "../engine/scene";
import { KITCHEN_PIECES } from "./music-kitchen";
import { ROOF_PIECES } from "./music-roof";
import { SCORED_PIECES } from "./score/pieces";
import { playSuspense } from "./suspense";
import {
  NOTES,
  once,
  paceToEndAt,
  RINGS_OUT,
  song,
  type Played,
  type Time,
} from "./tune";

/** The way home: down to the note the tune is about. */
const HOME = [3, 7, 5, 0] as const;
/** The same, and its very last note a half step too high. */
const NOT_HOME = [3, 7, 5, 1] as const;
/** How every episode says goodbye: as near as a voice, the bell well over the
 *  wood, for a phone. */
const SIGNATURE = { loud: 1.15, bell: 1.6 } as const;
const PIECES: Record<string, (time: Time) => Played> = {
  ...KITCHEN_PIECES,
  ...ROOF_PIECES,
  ...SCORED_PIECES,
  "tune-ends": (time) => once(time, NOTES, SIGNATURE),
  "tune-button": (time) => once(time, NOTES, { loud: 0.85 }),
  suspense: ({ seconds, holds, climbs }) => ({
    sound: playSuspense(seconds, holds, climbs),
    lastNote: seconds,
  }),
  "slow-night": (time) =>
    song(time, 2.6, [NOTES, [5, 8, 7, 2]], HOME, { loud: 0.62 }),
  "a-customer": (time) =>
    song(
      time,
      1.75,
      [
        [7, 12, 10, 15],
        [5, 10, 8, 12],
        [7, 12, 10, 7],
      ],
      [7, 12, 10, 12],
      {
        pace: 0.8,
        loud: 0.62,
        rings: 1.6,
      },
    ),
  whispers: (time) =>
    song(
      time,
      3.1,
      [
        [-5, -2, -3, -9],
        [-7, -4, -5, -10],
      ],
      [-5, -2, -4, -12],
      {
        pace: 1.3,
        loud: 0.62,
        rings: 1.2,
        bell: 0.4,
      },
    ),
  "off-we-go": (time) =>
    song(
      time,
      1.08,
      [
        [12, 15, 14, 19],
        [10, 14, 12, 17],
        [12, 15, 14, 8],
        [7, 12, 10, 15],
      ],
      [12, 15, 14, 12],
      { pace: 0.6, loud: 0.7, rings: 1.1 },
    ),
  // Its last note falls where the picture says (`lands`), if it says so.
  "slow-fall": (time) =>
    once(time, [15, 12, 10, 3], {
      pace: time.marks?.lands ? paceToEndAt(time.marks.lands) : 2.16,
      ...{ string: 0, bell: 3 },
    }),
  lullaby: (time) =>
    song(time, 2.9, [NOTES], NOT_HOME, {
      pace: 1.35,
      loud: 0.7,
      string: 0.45,
      bell: 1.7,
    }),
};
export function playMusic(cue: MusicCue) {
  const { piece, from, to, stops = false, holds, climbs, marks, words } = cue;
  const moved = (it: Stretch) => ({ from: it.from - from, to: it.to - from }),
    inItsOwn = (it?: Stretch) => it && moved(it);
  const play = PIECES[piece];
  if (!play) throw new Error(`No piece of music called "${piece}"`);
  const played = play({
      seconds: to - from,
      stops,
      holds: inItsOwn(holds),
      climbs: inItsOwn(climbs),
      marks:
        marks &&
        Object.fromEntries(
          Object.entries(marks).map(([name, at]) => [name, at - from]),
        ),
      words: words?.map(moved),
    }),
    ends = from + played.lastNote + RINGS_OUT;
  if (!stops && ends > to + 1e-6)
    throw new Error(
      `"${piece}" at ${from} s rings until ${ends.toFixed(2)} s: ${to} s cuts it off`,
    );
  return played;
}
