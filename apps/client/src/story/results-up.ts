/**
 * Whether a story stage's results (story-results.ts) are what the player
 * reads now: both overlays draw them once a story room is finished
 * (battle/match-overlays.ts, raid-ui.ts). Read live from the room.
 */
import { state } from "../app/app-state";

export const storyResultsUp = () =>
  state?.phase === "finished" && !!state.story;
