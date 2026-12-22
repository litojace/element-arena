import type { Page } from "@playwright/test";
import { FIGHTER_IDS, type CharacterId } from "@arena/shared";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import {
  buildStoryState,
  NO_STORY_PROGRESS,
} from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";

/**
 * Before the page opens: what the story's server says each champion has
 * given this player, as heart bits (friendship.ts), read by
 * apps/client/src/story/friends-met.ts.
 */
export async function befriend(
  page: Page,
  hearts: Partial<Record<CharacterId, number>>,
) {
  const state = {
    ...buildStoryState(
      NO_STORY_PROGRESS,
      STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: true })),
      STORY_CONTENT,
      STORY_CHAPTERS,
    ),
    friends: Object.entries(hearts).map(([champion, hearts]) => ({
      champion,
      hearts,
    })),
  };
  await page.addInitScript((state) => {
    (window as unknown as { __story: unknown }).__story = state;
  }, state);
}

/** Every champion's first heart, so each says its friend lines in the Lobby. */
export const befriendAll = (page: Page) =>
  befriend(page, Object.fromEntries(FIGHTER_IDS.map((id) => [id, 0b001])));
