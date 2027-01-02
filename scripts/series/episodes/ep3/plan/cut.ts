/** The film as it is cut: how long each shot is, and when its lines start.
 *  The clips take their lines' starts from here and are held to these lengths
 *  (series-ep3-lengths.test.ts); the sound and the joined film read both. */

import { BY_THE_TOWER, TOWER_LASTS } from "./climb";

/** Line files of episode-3/order-final.json, and when each one's first word
 *  is said, in seconds of its shot. */
type Lines = Readonly<Record<string, number>>;
const shot = (lasts: number, lines: Lines = {}) => ({ lasts, lines });

/** In the film's order, by the shots' names in plan/shots.md. */
const CUT = [
  ["1", shot(3.4, { "ep3-01-coilemur": 0.66 })],
  ["2", shot(1)],
  ["3", shot(3.7, { "ep3-n4-voltkit-made-it-1": 0.52 })],
  ...(BY_THE_TOWER
    ? ([
        ["3b", shot(3.9, { "ep3-02-pyranda-forty": 0.77 })],
        // (Its breath before the word is over the cut.)
        ["3c", shot(TOWER_LASTS, { "ep3-02-pyranda-floors": -0.35 })],
        ["4", shot(1.27)],
      ] as const)
    : ([
        ["3b", shot(5.42, { "ep3-02-pyranda-forty": 1.17 })],
        ["4", shot(3.1, { "ep3-02-pyranda-floors": 0.05 })],
      ] as const)),
  ["5", shot(4.5, { "ep3-n1-pyranda-follow": 0.15 })],
  ["6", shot(4.5, { "ep3-n2-voltkit-forty": 0.15 })],
  ["7", shot(3.2, { "ep3-n3-pyranda-we-did": 0.62 })],
  ["8", shot(2.8)],
  ["8b", shot(1.9)],
  ["9", shot(4.1, { "ep3-03-voltkit": 0.35 })],
  ["10", shot(3)],
  ["11", shot(2.2, { "ep3-04-pyranda": 0.3 })],
  ["12", shot(2.2, { "ep3-05-mossloth": 0.45 })],
  ["13", shot(2.6)],
  ["14", shot(3.6, { "ep3-06-coilemur": 0.1 })],
  ["15", shot(3)],
  ["16", shot(3.2, { "ep3-07-pyranda": 0.4 })],
  ["17", shot(3.1, { "ep3-08-coilemur": 0.25 })],
  ["18a", shot(1.5)],
  ["18", shot(3.2)],
  ["19", shot(2.4, { "ep3-09-voltkit": 0.3 })],
  ["20", shot(3.6, { "ep3-10-coilemur": 0.25 })],
  ["21", shot(6, { "ep3-11-coilemur": 0.45 })],
  ["22", shot(2.5, { "ep3-12-pyranda": 0.35 })],
  ["23", shot(4.4, { "ep3-13-coilemur": 1.45 })],
  ["24", shot(1.6, { "ep3-n5-voltkit-run-1": 0.6 })],
  ["25", shot(2.2)],
  ["26", shot(1.5)],
  ["26b", shot(0.9)],
  ["27", shot(3.5, { "ep3-01-coilemur": 0.95 })],
  ["33", shot(2)],
  ["34", shot(1.9)],
  ["35", shot(2.3)],
  ["36", shot(1.9, { "ep3-16-voltkit": 0.5 })],
  ["37", shot(1.9)],
  ["38", shot(2.3)],
  ["39", shot(1.7)],
  ["40", shot(3.8, { "ep3-17-coilemur": 0.25 })],
  ["42", shot(2.8)],
  ["43", shot(1.9)],
  ["44", shot(4, { "ep3-18-coilemur": 0.15, "ep3-19-mossloth": 2.2 })],
  ["45", shot(2)],
  [
    "46",
    shot(5.8, {
      "ep3-n6-coilemur-stay-0": 0.4,
      "ep3-n7-voltkit-fine-five-0": 2.6,
    }),
  ],
  ["47", shot(2.1)],
  ["47b", shot(2.4)],
  ["49", shot(4)],
  ["50", shot(5.6, { "ep3-21-pyranda": 0.05, "ep3-22-mossloth": 3.4 })],
  ["51", shot(3.9, { "ep3-n8-voltkit-minutes-yet-0": 1.8 })],
  ["52", shot(3.1, { "ep3-23-coilemur": 0.35 })],
  ["53", shot(4, { "ep3-n9-voltkit-ten-0": 0.6 })],
  ["55", shot(2.3)],
  ["56", shot(1.4)],
  ["57", shot(2)],
  // (Whoever says these two is not seen to speak: no clip has their mouth.)
  ["58", shot(5.67, { "ep3-25-shadopus": 2.2 })],
  ["59", shot(3.1, { "ep3-26-coilemur": 1.15 })],
  ["59b", shot(1.5)],
  [
    "60",
    shot(5.3, { "ep3-n10-shadopus-keys-0": 1.35, "ep3-27-shadopus": 3.6 }),
  ],
  ["62", shot(8.03)],
] as const satisfies readonly (readonly [string, ReturnType<typeof shot>])[];

export interface CutShot {
  name: string;
  /** In seconds of the film. */
  at: number;
  lasts: number;
  lines: Lines;
}
const FPS = 30;
/** A shot has whole frames, as many as film-frames.ts draws of it. */
const onFrames = (seconds: number) => Math.round(seconds * FPS) / FPS;

let ends = 0;
export const CUT_SHOTS: readonly CutShot[] = CUT.map(
  ([name, { lasts, lines }]) => {
    const it = { name, at: ends, lasts: onFrames(lasts), lines };
    ends = onFrames(ends + it.lasts);
    return it;
  },
);
export const FILM_SECONDS = ends;
export function cutShot(name: string): CutShot {
  const found = CUT_SHOTS.find((it) => it.name === name);
  if (!found) throw new Error(`Episode 3 has no shot "${name}"`);
  return found;
}
/** Shots with nobody in them, by the name of their scenery (scenery/). */
export const SCENERY_OF: Readonly<Record<string, string>> = {
  "2": "name-card",
  ...(BY_THE_TOWER ? { "3c": "the-whole-tower" } : {}),
  "38": "five-shadows",
  "47b": "the-night-passes",
};
/** Clips put between two others: their own number, so that those keep theirs. */
const BETWEEN: Readonly<Record<string, number>> = {
  "3b": 3.5,
  "8b": 8.5,
  "18a": 17.5,
  "26b": 26.5,
  "59b": 59.5,
};
/** What film-clip.mts films it as. */
export const filmedAs = (name: string) =>
  SCENERY_OF[name] ?? String(BETWEEN[name] ?? name);
/** The name in the plan of the clip with this number. */
export const nameOfClip = (number: number) =>
  Object.keys(BETWEEN).find((name) => BETWEEN[name] === number) ??
  String(number);
/** When a shot's line starts, in seconds of the shot. */
export function startOfLine(name: string, line: string) {
  const at = cutShot(name).lines[line];
  if (at === undefined) throw new Error(`Shot ${name} doesn't say "${line}"`);
  return at;
}
