/**
 * The server's word on the story for the account signed in now, put to work
 * in one place: its screens may open (story-flag.ts), the levels that hold
 * features back (feature-unlocks.ts), and where the player is (my-story.ts).
 */
import type { StoryState } from "../../../../packages/shared/src/story/progress";
import { openAtAnyLevel } from "../feature-unlocks";
import { forgetMyStory, setMyStory } from "./my-story";
import { setStoryOpen } from "./story-flag";

/** Yes, and where they are in it. */
export function storyOpened(state: StoryState) {
  setStoryOpen(true);
  openAtAnyLevel(!!state.anyLevel);
  // Last: whoever is told draws with the two above.
  setMyStory(state);
}

/** No, or nothing said yet: none of it shows. */
export function storyClosed() {
  setStoryOpen(false);
  openAtAnyLevel(false);
  forgetMyStory();
}
