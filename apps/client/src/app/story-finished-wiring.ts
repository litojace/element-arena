import { storyClosed, storyOpened } from "../story/server-word";
import { storyAsks } from "../story/story-flag";
import { askStoryState } from "../story/world/story-state";
import { accountsUI } from "./app-state";

/*
 * The signed-in account's story (story/my-story.ts) and the chapters it has
 * finished (story/finished-chapters.ts), asked once per account as its mail is
 * (mail-wiring.ts), from AccountUI's onChange: a chat line can hold a
 * finale sticker long before the player opens the world map, and the Lobby's
 * card says how far they are.
 *
 * The answer is also what opens the story to the account. A no (404) is
 * final until they sign in again. Without an answer the story stays closed,
 * and the server is asked again, less and less often.
 */

/** How long to wait before each new try (ms); the last one repeats. */
export const STORY_RETRY_MS = [5_000, 15_000, 60_000, 300_000] as const;
const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** The account the story is of. */
let owner: string | null = null;
/** Bumped as the account changes: an older one's tries end. */
let run = 0;

export async function refreshFinishedChapters() {
  const account = accountsUI?.account;
  const id = account?.id ?? null;
  if (id === owner) return;
  owner = id;
  const mine = ++run;
  storyClosed();
  if (!id || !storyAsks(!!account?.isAdmin)) return;
  for (let tries = 0; ; tries++) {
    const answer = await askStoryState((path) => accountsUI.api(path));
    // The answer is for the account that asked, if it is still the one here.
    if (mine !== run || answer.kind === "closed") return;
    if (answer.kind === "open") return storyOpened(answer.state);
    await pause(STORY_RETRY_MS[Math.min(tries, STORY_RETRY_MS.length - 1)]);
    if (mine !== run) return;
  }
}
