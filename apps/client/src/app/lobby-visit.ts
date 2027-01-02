/*
 * What this visit to the Lobby has held so far. After the training or the
 * tour a player wants to play, not to watch: the story's premiere then waits
 * for the next visit (app/story-intro-wiring.ts).
 */
let taught = false;

/** The Lobby comes up; `afterTraining`: right behind the training match. */
export const lobbyVisitBegins = (afterTraining: boolean) => {
  taught = afterTraining;
};
/** The Lobby's tour showed on this visit. */
export const noteTourShown = () => {
  taught = true;
};
/** A lesson came on this visit: nothing long after it. */
export const taughtThisVisit = () => taught;
