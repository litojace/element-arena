/**
 * Back to the world map from a stage's results (story-result-actions.ts, Leave):
 * a stage started on the map remembers how that map was opened, so Leave
 * opens it again the same way (its Back still goes to PLAY or the Lobby),
 * on the chapter of the stage just played (world-model.ts returnView).
 *
 * Set when the map starts a stage (story-entry.ts), cleared when the
 * player backs out of the map. A stage started any other way (the dev
 * tool) has none, and its Leave goes to the Lobby as before.
 */

/** Opens the map again, on the chapter of the stage `fromStage`. */
type Reopen = (fromStage: string) => void;

let reopen: Reopen | undefined;

/** The map that started a stage, to open again on its results' Leave. */
export function setMapOrigin(given: Reopen) {
  reopen = given;
}

/** The player backed out of the map: Leave goes to the Lobby again. */
export function clearMapOrigin() {
  reopen = undefined;
}

/** Whether Leave will open a map (a stage the map started). */
export const hasMapOrigin = () => reopen !== undefined;

/** Open the map the stage came from; false when it came from none. */
export function returnToStoryMap(fromStage: string): boolean {
  if (!reopen) return false;
  reopen(fromStage);
  return true;
}
