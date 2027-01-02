/**
 * The player's story state for the world map: GET /api/story with the
 * content this build carries (releases.ts STORY_CONTENT), checked at the
 * edge (state-schema.ts). None when it can't be read (signed out, offline,
 * the story not open to them): the map then shows a fresh one
 * (world-model.ts freshStoryState) and says so; the server still decides
 * each stage.
 */
import {
  STORY_CONTENT,
  STORY_CONTENT_PARAM,
} from "../../../../../packages/shared/src/story/releases";
import type { StoryState } from "../../../../../packages/shared/src/story/progress";
import { storyStateSchema } from "../../../../../packages/shared/src/story/state-schema";

/** An authorised GET on the game server (accounts.ts `api`). */
export type StoryApi = (path: string) => Promise<unknown>;

export const STORY_STATE_PATH = `/api/story?${STORY_CONTENT_PARAM}=${STORY_CONTENT}`;

/** What came of asking: the story's state, a no (it isn't open to them), or
 *  nothing to go by (offline, the server's own trouble, signed out). */
export type StoryAnswer =
  | { kind: "open"; state: StoryState }
  | { kind: "closed" }
  | { kind: "unknown" };

/** How the server says the story isn't there for this account (routes.ts). */
const CLOSED_STATUS = 404;

export async function askStoryState(api: StoryApi): Promise<StoryAnswer> {
  try {
    const parsed = storyStateSchema.safeParse(await api(STORY_STATE_PATH));
    if (parsed.success) return { kind: "open", state: parsed.data };
    console.warn("story-state: the answer is not a story state", {
      path: STORY_STATE_PATH,
      issues: parsed.error.issues.map((i) => i.path.join(".")),
    });
  } catch (error) {
    const { status } = error as { status?: number };
    if (status === CLOSED_STATUS) return { kind: "closed" };
    console.warn("story-state: could not load", {
      path: STORY_STATE_PATH,
      status,
    });
  }
  return { kind: "unknown" };
}

/** The state alone, for whoever needs no more: none without one. */
export async function loadStoryState(
  api: StoryApi,
): Promise<StoryState | undefined> {
  const answer = await askStoryState(api);
  return answer.kind === "open" ? answer.state : undefined;
}
