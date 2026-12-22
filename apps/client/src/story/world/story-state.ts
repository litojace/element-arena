/**
 * The player's story state for the world map: GET /api/story with the
 * content this build carries (releases.ts STORY_CONTENT), checked at the
 * edge (state-schema.ts). When it can't be read (signed out, offline, the
 * server's switch off), the map shows a fresh one (world-model.ts
 * freshStoryState) and says so; the server still decides each stage.
 */
import {
  STORY_CONTENT,
  STORY_CONTENT_PARAM,
} from "../../../../../packages/shared/src/story/releases";
import type { StoryState } from "../../../../../packages/shared/src/story/progress";
import { storyStateSchema } from "../../../../../packages/shared/src/story/state-schema";
import type { StoryCatalog } from "../../../../../packages/shared/src/story/types";
import { freshStoryState } from "./world-model";

/** An authorised GET on the game server (accounts.ts `api`). */
export type StoryApi = (path: string) => Promise<unknown>;

export const STORY_STATE_PATH = `/api/story?${STORY_CONTENT_PARAM}=${STORY_CONTENT}`;

export async function loadStoryState(
  api: StoryApi,
  catalog: StoryCatalog,
): Promise<{ state: StoryState; offline: boolean }> {
  try {
    const parsed = storyStateSchema.safeParse(await api(STORY_STATE_PATH));
    if (parsed.success) return { state: parsed.data, offline: false };
    console.warn("story-state: the answer is not a story state", {
      path: STORY_STATE_PATH,
      issues: parsed.error.issues.map((i) => i.path.join(".")),
    });
  } catch (error) {
    console.warn("story-state: could not load", {
      path: STORY_STATE_PATH,
      status: (error as { status?: number }).status,
    });
  }
  return { state: freshStoryState(catalog), offline: true };
}
