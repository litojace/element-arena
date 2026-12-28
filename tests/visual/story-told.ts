import type { Page } from "@playwright/test";
import {
  STORY_CHAPTERS,
  storyChapter,
} from "../../packages/shared/src/story/catalog";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import {
  buildStoryState,
  type StoryState,
} from "../../packages/shared/src/story/progress";

/** The harness's signed-in player (fake-api.ts). */
export const ME = "11111111-1111-4111-8111-111111111111";

/** The story as the server tells it once the first `cleared` main stages of
 *  each chapter, in order, are won with every star. */
export function storyAfter(...cleared: number[]): StoryState {
  const won = (chapter: string, n: number) =>
    storyChapter(chapter)!
      .stages.filter((s) => s.trail === "main")
      .slice(0, n)
      .map(({ id }) => ({
        id,
        stars: 7,
        bestSeconds: 61,
        clears: 1,
        encore: false,
      }));
  const stages = STORY_CHAPTERS.flatMap(({ id }, i) =>
    won(id, cleared[i] ?? 0),
  );
  return buildStoryState(
    { stages, claims: stages.map((s) => `stage:${s.id}`) },
    STORY_CHAPTERS.map(({ id }) => ({ chapter: id, released: true })),
    STORY_CONTENT,
    STORY_CHAPTERS,
  );
}
/** How many main stages chapter `id` has. */
export const mainStages = (id: string) =>
  storyChapter(id)!.stages.filter((s) => s.trail === "main").length;
/** The story with every main stage of every chapter won. */
export const storyDone = () =>
  storyAfter(...STORY_CHAPTERS.map(({ id }) => mainStages(id)));

/** What the game has told this player of the story so far (story/intro/
 *  told.ts), as the first page opens; what it tells after that is kept.
 *  Call it after skipTour, which says the premiere was seen. */
export const alreadyTold = (page: Page, told: Record<string, unknown>) =>
  page.addInitScript(
    ({ key, told }) => {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "set");
      localStorage.setItem(key, JSON.stringify(told));
    },
    { key: `arena-story-told:${ME}`, told },
  );
/** The story's state, as GET /api/story answers. */
export const storyIs = (page: Page, state: StoryState) =>
  page.addInitScript((state) => {
    (window as any).__story = state;
  }, state);
