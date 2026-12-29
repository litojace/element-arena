import {
  forgetFinishedChapters,
  noteStoryState,
} from "../story/finished-chapters";
import { loadStoryScreens } from "../story/load-screens";
import {
  setStoryOpenEarly,
  storyMayOpenEarly,
  storyScreensAllowed,
} from "../story/story-flag";
import { loadStoryState } from "../story/world/story-state";
import { accountsUI } from "./app-state";

/*
 * Which Story chapters the signed-in account has finished
 * (story/finished-chapters.ts), asked once per account as its mail is
 * (mail-wiring.ts), from AccountUI's onChange: a chat line can hold a
 * finale sticker long before the player opens the world map.
 *
 * While story mode is off only an admin account asks, and the answer is
 * also what opens the story to it: the server refuses everyone else (404).
 * Any other answer, or none, leaves the story closed.
 */

/** The account the finished chapters are of. */
let owner: string | null = null;

export async function refreshFinishedChapters() {
  const account = accountsUI?.account;
  const id = account?.id ?? null;
  if (id === owner) return;
  owner = id;
  forgetFinishedChapters();
  setStoryOpenEarly(false);
  const early = !storyScreensAllowed();
  if (!id || (early && !(storyMayOpenEarly() && account?.isAdmin))) return;
  const state = await loadStoryState((path) => accountsUI.api(path));
  // The answer is for the account that asked, if it is still the one here.
  if (!state || owner !== id) return;
  if (early) {
    setStoryOpenEarly(true);
    // Ahead of the first tap; one that fails is tried again by that tap.
    void loadStoryScreens().catch(() => {});
  }
  noteStoryState(state);
}
