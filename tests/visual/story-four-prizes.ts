import type { Page } from "@playwright/test";
import { STORY_ENTRANCE, STORY_FRAME } from "../../packages/shared/src/journey";
import { C1_KEEPER_TITLE } from "../../packages/shared/src/story/chapters/c1";
import type {
  StoryReward,
  StoryStage,
} from "../../packages/shared/src/story/types";

/**
 * As much as any stage's first clear gives: a title and three items (the
 * story's last stage), from what is in the game already. The title takes two lines
 * beside the pictures in Vietnamese.
 */
export const FOUR_PRIZES: StoryReward = {
  coins: 100,
  shards: 2,
  xp: 100,
  titles: [{ id: C1_KEEPER_TITLE, since: 1 }],
  items: [
    { id: "tidal-aura", since: 1 },
    { id: STORY_ENTRANCE.id, since: 1 },
    { id: STORY_FRAME.id, since: 1 },
  ],
};

/** Gives the page's stage `stageId` other facts (harness/story-stage-stand-in.ts). */
export const standIn = (
  page: Page,
  stageId: string,
  facts: Partial<StoryStage>,
) =>
  page.evaluate(
    async ([path, stageId, facts]) =>
      (await import(/* @vite-ignore */ path)).standIn(stageId, facts),
    ["/story-stage-stand-in.ts", stageId, facts] as const,
  );
