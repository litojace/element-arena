import { ROAD } from "../on-the-road";
import { STEP } from "../second-step";

/** A place; or two, for a scene that goes on somewhere else after so many of
 *  its own seconds. */
type Its = string | { first: string; from: number; then: string };
/** Which of episode 1's scenes are in one place, on one drawing with one count
 *  of units, so that what is seen in one can be looked for in the next. */
const PLACES: Readonly<Record<string, Its>> = {
  "ep1-cold-open": "the table",
  "ep1-slow-day": "the table, before",
  "ep1-first-knock": "the table",
  "ep1-peeking": "the table",
  "ep1-at-the-door": "the door",
  "ep1-on-the-road": {
    ...{ first: "the road", from: ROAD.backwards, then: "past the bend" },
  },
  "ep1-sloth-time": "the road",
  "ep1-second-step": {
    ...{ first: "the brook", from: STEP.night, then: "the camp" },
  },
  "ep1-nine": "the camp",
  "ep1-the-eye": "the camp",
};
/** (Its seconds are counted a little off: a cut's first frame is after it.) */
const NEARLY = 1e-3;
/** Where a scene is, so many seconds into it. One that is in no such place is
 *  a place of its own. */
export function placeOf(scene: string, seconds: number) {
  const its = PLACES[scene] ?? scene;
  if (typeof its === "string") return its;
  return seconds + NEARLY < its.from ? its.first : its.then;
}
/** A champion's height there, about: each stands at its own depth. */
export const TALL = 200;
/** So near that a shot is about one thing alone. */
export const NEAR = 7;
