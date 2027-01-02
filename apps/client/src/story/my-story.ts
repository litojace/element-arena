/**
 * This account's story state (GET /api/story), as last read: undefined
 * before the server has answered, for a guest without one, offline, or
 * while the server's switch is off. Told by the account's sign-in
 * (app/story-finished-wiring.ts) and by the world map each time it loads
 * (world/world-map.ts). Read live by what tells of the story outside it:
 * the Lobby's card, PLAY's card and the premiere (intro/).
 */
import type { StoryState } from "../../../../packages/shared/src/story/progress";
import { forgetFinishedChapters, noteStoryState } from "./finished-chapters";

let mine: StoryState | undefined;
const watchers = new Set<() => void>();
const visitors = new Set<() => void>();
/** What is known of this account's story has changed: say so. */
export const tellMyStory = () => {
  for (const told of watchers) told();
};

export const myStory = () => mine;
/** They have won a stage of it. */
export const storyBegun = () =>
  !!mine?.chapters.some((c) => c.stages.some((s) => s.clears > 0));

/** `told` runs whenever this account's state arrives or goes. */
export const onMyStory = (told: () => void) => void watchers.add(told);

/** `told` runs whenever the world map has opened on this account's state. */
export const onStoryVisit = (told: () => void) => void visitors.add(told);
export const storyVisited = () => {
  for (const told of visitors) told();
};

export function setMyStory(state: StoryState) {
  mine = state;
  noteStoryState(state);
  tellMyStory();
}

/** Another account, or none: nothing is known of its story yet. */
export function forgetMyStory() {
  forgetFinishedChapters();
  if (!mine) return;
  mine = undefined;
  tellMyStory();
}
