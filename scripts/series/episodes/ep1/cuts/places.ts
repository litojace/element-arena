/** Which of episode 1's scenes are in one place, on one drawing with one count
 *  of units, so that what is seen in one can be looked for in the next. */
const PLACES: Readonly<Record<string, string>> = {
  "ep1-cold-open": "the table",
  "ep1-slow-day": "the table, before",
  "ep1-first-knock": "the table",
  "ep1-peeking": "the table",
  "ep1-at-the-door": "the door",
  "ep1-on-the-road": "the road",
  "ep1-sloth-time": "the road",
  "ep1-second-step": "the camp",
  "ep1-nine": "the camp",
  "ep1-the-eye": "the camp",
};
/** A scene that is in no such place is one of its own. */
export const placeOf = (scene: string) => PLACES[scene] ?? scene;
/** A champion's height there, about: each stands at its own depth. */
export const TALL = 200;
/** So near that a shot is about one thing alone. */
export const NEAR = 7;
