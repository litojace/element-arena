/**
 * Where a player is in the story, for what tells of it outside the story
 * itself (the Lobby's card, PLAY's card): one answer for all of them, read
 * from the account's state (my-story.ts).
 */
import type { CharacterId } from "@arena/shared";
import {
  STORY_CHAPTERS,
  storyChapter,
} from "../../../../../packages/shared/src/story/catalog";
import type {
  StoryChapterState,
  StoryState,
} from "../../../../../packages/shared/src/story/progress";
import { starCount } from "../../../../../packages/shared/src/story/star-goals";
import type {
  StoryCatalog,
  StoryChapterId,
  StoryStageId,
} from "../../../../../packages/shared/src/story/types";
import { stageNumber } from "../stage-label";

export type StoryMoment =
  /** Nothing cleared yet. */
  | "before"
  /** Partway through a chapter: `stage` is the next to play. */
  | "stage"
  /** The chapter before is finished and this one waits, untouched. */
  | "chapter"
  /** Every main stage there is, cleared. */
  | "done";

export interface StoryNow {
  moment: StoryMoment;
  chapter: {
    id: StoryChapterId;
    order: number;
    leads: readonly CharacterId[];
  };
  /** The next main stage, with its number on its trail. */
  stage?: { id: StoryStageId; n: number };
  /** Stars won over the chapters begun, of those they hold. */
  stars: { won: number; of: number };
  /** Something opened that the player hasn't been to see. */
  isNew: boolean;
}

/**
 * What PLAY's card shows while the player's state isn't known (offline, a
 * guest, a player who can't start it yet): the start, with nothing new.
 */
export const storyUntold = (
  catalog: StoryCatalog = STORY_CHAPTERS,
): StoryNow => ({
  moment: "before",
  chapter: { ...catalog[0] },
  stars: { won: 0, of: 0 },
  isNew: false,
});

/** The stars one stage holds. */
const STAGE_STARS = 3;
const begun = (c: StoryChapterState) => c.stages.some((s) => s.clears > 0);

/** The newest chapter open, by its place in the story (0: none). */
export const newestOpen = (
  state: StoryState,
  catalog: StoryCatalog = STORY_CHAPTERS,
) =>
  Math.max(
    0,
    ...state.chapters
      .filter((c) => c.open)
      .map((c) => storyChapter(c.id, catalog)?.order ?? 0),
  );

/** `visited`: the newest chapter open at the last visit (told.ts). */
export function storyNow(
  state: StoryState,
  visited: number,
  catalog: StoryCatalog = STORY_CHAPTERS,
): StoryNow | null {
  const open = state.chapters.flatMap((state) => {
    const chapter = state.open && storyChapter(state.id, catalog);
    if (!chapter) return [];
    const next = chapter.stages.find((stage) => {
      const now = state.stages.find((s) => s.id === stage.id);
      return stage.trail === "main" && now?.open && !now.clears;
    });
    return [{ chapter, state, next }];
  });
  const at = open.find((c) => c.next) ?? open[open.length - 1];
  if (!at) return null;
  const { chapter, state: held, next } = at;
  const played = open.filter((c) => begun(c.state));
  const moment = !played.length
    ? "before"
    : !next
      ? "done"
      : begun(held)
        ? "stage"
        : "chapter";
  const stages = played.flatMap((c) => c.state.stages);
  return {
    moment,
    chapter: { id: chapter.id, order: chapter.order, leads: chapter.leads },
    stage: next && { id: next.id, n: stageNumber(chapter, next) },
    stars: {
      won: stages.reduce((n, s) => n + starCount(s.stars), 0),
      of: stages.length * STAGE_STARS,
    },
    // Nothing is new to one who has played it all, on another phone say.
    isNew: moment !== "done" && newestOpen(state, catalog) > visited,
  };
}
