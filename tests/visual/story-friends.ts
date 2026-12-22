import type { Page } from "@playwright/test";
import { FIGHTER_IDS } from "@arena/shared";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  buildStoryState,
  NO_STORY_PROGRESS,
} from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";

/**
 * Before the page opens: the story's server says every champion has given
 * this player its first heart, so each says its friend lines in the Lobby
 * (apps/client/src/story/friends-met.ts).
 */
export async function befriendAll(page: Page) {
  const state = {
    ...buildStoryState(
      NO_STORY_PROGRESS,
      STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: true })),
      STORY_CONTENT,
      STORY_CHAPTERS,
    ),
    friends: FIGHTER_IDS.map((champion) => ({ champion, hearts: 1 })),
  };
  await page.addInitScript((state) => {
    (window as unknown as { __story: unknown }).__story = state;
  }, state);
}
