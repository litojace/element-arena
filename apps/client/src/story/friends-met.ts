/**
 * Who the player has befriended in the story, for screens outside it: the
 * Lobby says a friend's own lines (lobby-quips.ts, FRIEND_QUIPS). Read from
 * the server's story state when the Lobby opens and kept for the account it
 * was read for, so another account on this device never sees it.
 */
import type { CharacterId } from "../../../../packages/shared/src/index";
import { STORY_CHAPTERS } from "../../../../packages/shared/src/story/catalog";
import { heartCount } from "../../../../packages/shared/src/story/friendship";
import type { StoryFriendState } from "../../../../packages/shared/src/story/progress";
import { loadStoryState, type StoryApi } from "./world/story-state";

let met: { account: string; levels: ReadonlyMap<string, number> } | undefined;

/** Keep what the server said about `account`'s friendships. */
export function setFriendsMet(
  account: string,
  friends: readonly StoryFriendState[],
) {
  met = {
    account,
    levels: new Map(friends.map((f) => [f.champion, heartCount(f.hearts)])),
  };
}

/** How many hearts `champion` has given `account` (0 while unknown). */
export const friendLevel = (
  account: string | undefined,
  champion: CharacterId,
) => (account && met?.account === account && met.levels.get(champion)) || 0;

/** The account asked about since the Lobby last opened. */
let asked: string | undefined;
/** The Lobby opens again: a stage may have raised a friendship since. */
export function askFriendsAgain() {
  asked = undefined;
}

/**
 * Ask the server about `account`'s friendships, once a Lobby visit. An
 * answer that can't be read keeps what was known.
 */
export async function loadFriendsMet(account: string, api: StoryApi) {
  if (asked === account) return;
  asked = account;
  const { state, offline } = await loadStoryState(api, STORY_CHAPTERS);
  if (!offline) setFriendsMet(account, state.friends);
}
