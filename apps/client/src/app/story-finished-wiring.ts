import { forgetMyStory, setMyStory } from "../story/my-story";
import { storyScreensAllowed } from "../story/story-flag";
import { loadStoryState } from "../story/world/story-state";
import { STORY_CHAPTERS } from "../../../../packages/shared/src/story/catalog";
import { accountsUI } from "./app-state";

/*
 * The signed-in account's story (story/my-story.ts) and the chapters it has
 * finished (story/finished-chapters.ts), asked once per account as its mail is
 * (mail-wiring.ts), from AccountUI's onChange: a chat line can hold a
 * finale sticker long before the player opens the world map, and the Lobby's
 * card says how far they are. Nothing is asked while story mode is off.
 */

/** The account the story is of. */
let owner: string | null = null;

export async function refreshFinishedChapters() {
  const id = accountsUI?.account?.id ?? null;
  if (id === owner) return;
  owner = id;
  forgetMyStory();
  if (!id || !storyScreensAllowed()) return;
  const { state, offline } = await loadStoryState(
    (path) => accountsUI.api(path),
    STORY_CHAPTERS,
  );
  // The answer is for the account that asked, if it is still the one here.
  if (!offline && owner === id) setMyStory(state);
}
