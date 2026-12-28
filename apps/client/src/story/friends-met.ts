/**
 * Who the player has befriended in the story, for screens outside it: the
 * Lobby says a friend's own lines (lobby-quips.ts, FRIEND_QUIPS) and the
 * player card opens its Comic portrait (screens/avatar-picker.ts). Read from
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

/**
 * `account`'s friendships, as hearts by champion: the champions the story
 * has introduced so far. Undefined while unknown.
 */
export const friendLevels = (
  account: string | undefined,
): ReadonlyMap<string, number> | undefined =>
  account && met?.account === account ? met.levels : undefined;

/** How many hearts `champion` has given `account` (0 while unknown). */
export const friendLevel = (
  account: string | undefined,
  champion: CharacterId,
) => friendLevels(account)?.get(champion) ?? 0;

/** The account asked about since the Lobby last opened, and the answer. */
let asked: { account: string; answer: Promise<void> } | undefined;
/** The Lobby opens again: a stage may have raised a friendship since. */
export function askFriendsAgain() {
  asked = undefined;
}

/**
 * Ask the server about `account`'s friendships, once a Lobby visit: every
 * caller waits for the one answer. One that can't be read keeps what was
 * known.
 */
export function loadFriendsMet(account: string, api: StoryApi) {
  if (asked?.account !== account)
    asked = { account, answer: askFriendsMet(account, api) };
  return asked.answer;
}
async function askFriendsMet(account: string, api: StoryApi) {
  const { state, offline } = await loadStoryState(api, STORY_CHAPTERS);
  if (!offline) setFriendsMet(account, state.friends);
}
