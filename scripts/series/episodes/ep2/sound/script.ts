/** Episode 2 as its sound has it: who speaks when, and all of plan/sounds.ts on
 *  the film's clock. */
import {
  FPS,
  type MusicCue,
  type SceneScript,
  type Sound,
} from "../../../engine/scene";
import { fromDb } from "../../../sound/dsp";
import { loudBeside } from "../../../sound/beside-voice";
import { linesIn } from "../film/lines";
import { LAST_SHOT, THE_END } from "../film/the-end";
import {
  AMBIENCE,
  LEVELS,
  MUSIC,
  SOUNDS,
  type Level,
  type Moment,
  type Music,
} from "../plan/sounds";
import { theShot, timedShots } from "../plan/timed";
import { BEHIND, MADE_OF, type Part } from "./made-of";

const SHOTS = timedShots();
const startOf = (shot: number) => theShot(shot, SHOTS).at,
  endOf = (shot: number) => startOf(shot) + theShot(shot, SHOTS).lasts,
  timeOf = ([shot, seconds]: Moment) => startOf(shot) + seconds;
const dbOf = (level: Level | number) =>
  typeof level === "number" ? level : LEVELS[level];

function madeOf(
  { kind, at = 0, for: lasts, every, quick, nth, lands, db = 0 }: Part,
  from: number,
  seconds: number,
  level: Level | number,
): Sound {
  const it: Sound = {
    ...{ kind, at: from + at, every, quick, nth, lands },
    for: lasts === true ? seconds : lasts,
  };
  return { ...it, loud: loudBeside(it, dbOf(level) + db) };
}
const partsOf = <T>(all: Readonly<Record<string, T>>, what: string): T => {
  const parts = all[what];
  if (!parts) throw new Error(`sound/made-of.ts doesn't say what "${what}" is`);
  return parts;
};
const inShots = Object.entries(SOUNDS)
  .filter(([shot]) => Number(shot) !== LAST_SHOT)
  .flatMap(([shot, sounds]) =>
    sounds.flatMap(([what, from, to, level]) =>
      partsOf(MADE_OF, what).map((part) =>
        madeOf(part, startOf(Number(shot)) + from, to - from, level),
      ),
    ),
  );
const behind = AMBIENCE.flatMap(({ what, from, to, level }) =>
  partsOf(BEHIND, what).flatMap(({ falls = [], ...part }) => {
    const starts = startOf(from),
      lasts = endOf(to) - starts,
      whole = madeOf({ ...part, for: true }, starts, lasts, level),
      marks = [[0, 1] as const, ...falls].filter(([, k]) => k > 0);
    // (One that falls is a stretch for each loudness: beds.ts joins them.)
    return marks.map(([at, k], i) => {
      const until = falls[i]?.[0] ?? lasts;
      return {
        ...whole,
        at: starts + at,
        for: until - at,
        loud: whole.loud! * k,
      };
    });
  }),
);
/** A cue is as loud as it is made where the plan says "under". */
const loudOf = (level: Level) => fromDb(LEVELS[level] - LEVELS.under);
/** The suspense piece is made for the end of an episode: it is as loud as it
 *  is in episode 1. */
const AS_MADE: readonly string[] = ["suspense"];
function cueOf({ piece, from, to, ...it }: Music): MusicCue[] {
  if (!piece) return [];
  return [
    {
      piece,
      from: it.starts ? timeOf(it.starts) : startOf(from),
      to: it.ends ? timeOf(it.ends) : endOf(to),
      loud: AS_MADE.includes(piece) ? 1 : loudOf(it.level),
      stops: !it.ringsOut,
      ...(it.holds && {
        holds: { from: timeOf(it.holds[0]), to: timeOf(it.holds[1]) },
      }),
      ...(it.lands && { marks: { lands: timeOf(it.lands) } }),
    },
  ];
}
const later = <T extends { at: number }>(it: T, by: number) => ({
    ...it,
    at: it.at + by,
  }),
  ends = startOf(LAST_SHOT);

export const EPISODE_2: SceneScript = {
  name: "ep2",
  seconds: Math.round(endOf(LAST_SHOT) * FPS) / FPS,
  cast: ["pyranda", "mossloth", "voltkit", "cindrake"],
  cuts: SHOTS.map(({ at }) => at),
  camera: [],
  lines: SHOTS.flatMap((shot) =>
    linesIn(shot).map((line) => ({
      ...later(line, shot.at),
      until: line.until + shot.at,
    })),
  ),
  screams: [],
  soundWords: [],
  outdoors: SHOTS.filter(({ from }) => from === "outside").map((shot) => ({
    ...{ from: shot.at, to: shot.at + shot.lasts },
  })),
  sounds: [
    ...[...inShots, ...behind].sort((a, b) => a.at - b.at),
    ...THE_END.sounds.map((it) => later(it, ends)),
  ],
  music: [
    ...MUSIC.flatMap(cueOf),
    ...THE_END.music.map((it) => ({
      ...{ ...it, from: it.from + ends, to: it.to + ends },
    })),
  ],
};
