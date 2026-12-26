/**
 * Back to the world map from a stage's results (story-result-actions.ts:
 * Continue after a win, Leave after a loss): a stage started on the map
 * remembers how that map was opened, so they open it again the same way
 * (its Back still goes to PLAY or the Lobby),
 * on the chapter of the stage just played (world-model.ts returnView).
 *
 * Set when the map starts a stage (story-entry.ts), cleared when the
 * player backs out of the map. A stage started any other way (the dev
 * tool) has none, and they go to the Lobby.
 */

/** Opens the map again, on the chapter of the stage `fromStage`. */
type Reopen = (fromStage: string) => void;

let reopen: Reopen | undefined;

/** The map that started a stage, to open again from its results. */
export function setMapOrigin(given: Reopen) {
  reopen = given;
}

/** The player backed out of the map: results go to the Lobby again. */
export function clearMapOrigin() {
  reopen = undefined;
}

/** Whether the results will open a map (a stage the map started). */
export const hasMapOrigin = () => reopen !== undefined;

/** Open the map the stage came from; false when it came from none. */
export function returnToStoryMap(fromStage: string): boolean {
  if (!reopen) return false;
  reopen(fromStage);
  return true;
}
