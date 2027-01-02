/** Episode 3 as its sound has it: who speaks when, and all of plan/sounds.ts
 *  on the film's clock. */
import type { SceneScript, Sound } from "../../../engine/scene";
import { loudBeside } from "../../../sound/beside-voice";
import { fromDb } from "../../../sound/dsp";
import { linesIn } from "../film/lines";
import { LAST_SHOT, THE_END } from "../film/the-end";
import { CUT_SHOTS, cutShot, FILM_SECONDS } from "../plan/cut";
import { filmedAt } from "../plan/pace";
import {
  BEHIND,
  dbOf,
  LEVELS,
  MUSIC,
  SOUNDS,
  type Level,
  type Moment,
} from "../plan/sounds";

const startOf = (shot: string) => cutShot(shot).at,
  endOf = (shot: string) => startOf(shot) + cutShot(shot).lasts,
  timeOf = ([shot, seconds]: Moment) => startOf(shot) + filmedAt(shot, seconds);
const leveled = (it: Sound, level: Level): Sound => ({
  ...it,
  loud: loudBeside(it, dbOf(level)),
});
const inShots = Object.entries(SOUNDS).flatMap(([shot, sounds]) =>
  sounds.map(({ level, at, lands, ...it }) => {
    // (Told on the clip's clock; heard on the film's.)
    const starts = filmedAt(shot, at),
      since = (seconds: number) => filmedAt(shot, at + seconds) - starts;
    return leveled(
      {
        ...it,
        at: startOf(shot) + starts,
        ...(it.for && { for: since(it.for) }),
        ...(lands && { lands: lands.map(since) }),
      },
      level,
    );
  }),
);
const behind = BEHIND.map(({ kind, from, to, level }) =>
  leveled({ kind, at: startOf(from), for: endOf(to) - startOf(from) }, level),
);
/** A piece is as loud as it is made where the plan says "under". */
const loudOf = (level: Level) => fromDb(dbOf(level) - LEVELS.under);
const ends = startOf(LAST_SHOT);

export const EPISODE_3: SceneScript = {
  name: "ep3",
  seconds: FILM_SECONDS,
  cast: ["voltkit", "pyranda", "mossloth", "coilemur", "shadopus"],
  cuts: CUT_SHOTS.map(({ at }) => at),
  camera: [],
  lines: CUT_SHOTS.flatMap((shot) =>
    linesIn(shot).map((line) => ({
      ...line,
      ...{ at: line.at + shot.at, until: line.until + shot.at },
    })),
  ),
  screams: [],
  soundWords: [],
  // The whole of it is on a roof, but for the card.
  outdoors: [
    { from: 0, to: startOf("2") },
    { from: endOf("2"), to: FILM_SECONDS },
  ],
  sounds: [
    ...[...inShots, ...behind].sort((a, b) => a.at - b.at),
    ...THE_END.sounds.map((it) => ({ ...it, at: it.at + ends })),
  ],
  music: [
    ...MUSIC.map(({ piece, starts, ends: until, level, ringsOut }) => ({
      ...{ piece, from: timeOf(starts), to: timeOf(until) },
      ...{ loud: loudOf(level), stops: !ringsOut },
    })),
    ...THE_END.music.map((it) => ({
      ...{ ...it, from: it.from + ends, to: it.to + ends },
    })),
  ],
};
