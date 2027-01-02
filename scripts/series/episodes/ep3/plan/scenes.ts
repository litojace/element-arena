/** Episode 3 in scenes of about 10 to 20 s: each is finished, seen and locked
 *  by itself. A scene starts where the place, the time or the game changes. */
import { CUT_SHOTS, type CutShot } from "./cut";

export interface Scene {
  /** From 1. */
  number: number;
  name: string;
  shots: readonly CutShot[];
  /** In seconds of the film. */
  at: number;
  lasts: number;
}
/** Each scene's first shot; it goes on to the next one's. */
const STARTS: readonly (readonly [first: string, name: string])[] = [
  ["1", "Cold open, and forty floors"],
  ["6", "Nobody climbs forty floors"],
  ["13", "The very long tail"],
  ["18a", "The first pull"],
  ["23", "Then you stay forever"],
  ["33", "A hat, and a bolt"],
  ["35", "The lights go out"],
  ["42", "Three knocks, and five minutes"],
  ["47b", "The morning"],
  ["52", "Ten minutes"],
  ["56", "The badge"],
  ["60", "The second visitor"],
];

export function scenes(shots: readonly CutShot[] = CUT_SHOTS): Scene[] {
  const firsts = STARTS.map(([name]) => {
    const first = shots.findIndex((it) => it.name === name);
    if (first < 0) throw new Error(`No shot ${name} for a scene to start at`);
    return first;
  });
  return STARTS.map(([, name], i) => {
    const own = shots.slice(firsts[i], firsts[i + 1]);
    return {
      ...{ number: i + 1, name, shots: own, at: own[0].at },
      lasts: own.reduce((sum, it) => sum + it.lasts, 0),
    };
  });
}
export function theScene(number: number, all = scenes()): Scene {
  const found = all[number - 1];
  if (!found) throw new Error(`Episode 3 has no scene ${number}`);
  return found;
}
/** The scenes from one to another, in one stretch of the film. */
export function scenesFrom(first: number, last: number, all = scenes()) {
  if (last < first) throw new Error(`Scene ${last} is before scene ${first}`);
  const own = all.slice(
    theScene(first, all).number - 1,
    theScene(last, all).number,
  );
  return {
    shots: own.flatMap(({ shots }) => shots),
    at: own[0].at,
    lasts: own.reduce((sum, { lasts }) => sum + lasts, 0),
  };
}
