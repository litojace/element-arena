/*
 * What this visit to the Lobby has held so far. After the training or the
 * tour a player wants to play, not to watch: the story's premiere then waits
 * for the next visit (app/story-intro-wiring.ts).
 */
/** How long the Lobby has only just come up (ms, lobby-moment.ts): what shows
 *  by itself then may still be being made. */
export const MOMENT_MS = 10_000;

let taught = false;
let began = -Infinity;

/** The Lobby comes up; `afterTraining`: right behind the training match. */
export const lobbyVisitBegins = (afterTraining: boolean) => {
  taught = afterTraining;
  began = performance.now();
};
/** When it came up (performance.now). */
export const lobbyVisitBegan = () => began;
/** The Lobby's tour showed on this visit. */
export const noteTourShown = () => {
  taught = true;
};
/** A lesson came on this visit: nothing long after it. */
export const taughtThisVisit = () => taught;
