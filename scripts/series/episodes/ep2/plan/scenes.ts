/** Episode 2 in scenes of about 10 to 20 s: each is finished, seen and locked
 *  by itself. A scene starts where the place, the time or the game changes. */
import { numberFrom } from "./shots";
import { timedShots, type TimedShot } from "./timed";

export interface Scene {
  /** From 1. */
  number: number;
  name: string;
  shots: readonly TimedShot[];
  /** In seconds of the film. */
  at: number;
  lasts: number;
}
/** Each scene's first shot; it goes on to the next one's. */
const STARTS: readonly (readonly [first: string, name: string])[] = [
  ["1", "Cold open, and into the bakery"],
  ["8", "The doors, and the shadow"],
  ["15", "The last door is an oven"],
  ["21", "The box knocks"],
  ["27", "Lightning and flour"],
  ["32", "Which one? The chestnut"],
  ["40", "Was I brave? The spoon"],
  ["44", "The nut on the cake"],
  ["48", "Who ate the butter"],
  ["53", "Too many arms, and the ink"],
  ["58", "Dark: number eight"],
  ["63", "The eye in the oven"],
];

export function scenes(shots = timedShots()): readonly Scene[] {
  const firsts = STARTS.map(([label]) => {
    const first = shots.findIndex((it) => it.number === numberFrom(label));
    if (first < 0) throw new Error(`No shot ${label} for a scene to start at`);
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
export function theScene(number: number, all = scenes()) {
  const found = all[number - 1];
  if (!found) throw new Error(`Episode 2 has no scene ${number}`);
  return found;
}
export const sceneOf = (shot: number, all = scenes()) =>
  all.find((it) => it.shots.some(({ number }) => number === shot))!;
