/**
 * A player's story progress: what the database keeps (`storyProgressSchema`,
 * the answer of arena_story_state and arena_story_progress_of), and the
 * state an app is sent (`StoryState`, GET /api/story), built from it by
 * pure functions: what is open, how many stars, which chests are claimed.
 */
import { z } from "zod";
import { friendHearts, storyFriends } from "./friendship.js";
import {
  contentNeeded,
  knownCatalog,
  knownChapter,
  type StoryRelease,
} from "./releases.js";
import { chestRef, stageRef } from "./rewards.js";
import { CLEAR_STAR, starCount } from "./star-goals.js";
import type {
  StoryCatalog,
  StoryChapter,
  StoryChapterId,
  StoryStageId,
} from "./types.js";

/** The database's rows for one player: stages played and rewards claimed. */
export const storyProgressSchema = z
  .object({
    stages: z.array(
      z
        .object({
          id: z.string().max(32),
          stars: z.number().int().min(0).max(7),
          bestSeconds: z.number().nonnegative().nullable(),
          clears: z.number().int().nonnegative(),
          encore: z.boolean(),
          /** The champions it was won with (absent before the friendship migration). */
          wonAs: z.array(z.string().max(32)).optional(),
        })
        .strict(),
    ),
    claims: z.array(z.string().max(64)),
  })
  .strict();
export type StoryProgress = z.infer<typeof storyProgressSchema>;
export const NO_STORY_PROGRESS: StoryProgress = { stages: [], claims: [] };

/** A stage's star bits in saved progress (0 when never won). */
export const stageStars = (progress: StoryProgress, id: StoryStageId) =>
  progress.stages.find((s) => s.id === id)?.stars ?? 0;

const cleared = (progress: StoryProgress, id: StoryStageId) =>
  (stageStars(progress, id) & CLEAR_STAR) !== 0;

/** A chapter's stars, counted over the stages given (all of it on the server). */
export const chapterStars = (progress: StoryProgress, chapter: StoryChapter) =>
  chapter.stages.reduce((n, s) => n + starCount(stageStars(progress, s.id)), 0);

/** Saved progress with one more win in it: the stage, its stars, the champion. */
export function progressWith(
  progress: StoryProgress,
  won: { stageId: StoryStageId; stars: number; champion: string },
): StoryProgress {
  const before = progress.stages.find((s) => s.id === won.stageId);
  const after = {
    bestSeconds: null,
    encore: false,
    ...before,
    id: won.stageId,
    stars: (before?.stars ?? 0) | won.stars,
    clears: (before?.clears ?? 0) + 1,
    wonAs: [...new Set([...(before?.wonAs ?? []), won.champion])],
  };
  return {
    ...progress,
    stages: [...progress.stages.filter((s) => s !== before), after],
  };
}

/** Whether a chapter is open: the first, or the one before it finished. */
export function chapterOpen(
  progress: StoryProgress,
  chapter: StoryChapter,
  catalog: StoryCatalog,
) {
  if (chapter.after === null) return true;
  const before = catalog.find((c) => c.id === chapter.after);
  return !!before && cleared(progress, before.finale);
}

/** Whether a stage of an open chapter is open: every stage before it cleared. */
export const stageOpen = (
  progress: StoryProgress,
  chapter: StoryChapter,
  stage: StoryChapter["stages"][number],
  catalog: StoryCatalog,
) =>
  chapterOpen(progress, chapter, catalog) &&
  stage.after.every((id) => cleared(progress, id));

export interface StoryStageState {
  id: StoryStageId;
  open: boolean;
  stars: number;
  bestSeconds: number | null;
  clears: number;
  /** The first clear's reward has been paid. */
  claimed: boolean;
  /** Its Encore has been won (it opens with the third star). */
  encore: boolean;
}
export interface StoryChapterState {
  id: StoryChapterId;
  open: boolean;
  /** Its finale stage is cleared. */
  done: boolean;
  /** Stars over every stage of the chapter, also those this app can't show. */
  stars: number;
  stages: StoryStageState[];
  chests: { stars: number; claimed: boolean }[];
}
/** A champion met in the story and the hearts it has given (friendship.ts, bits). */
export interface StoryFriendState {
  champion: string;
  hearts: number;
}
/** What an app is sent: only what it can draw. */
export interface StoryState {
  /** The content version the answer was cut to (the app's own). */
  content: number;
  chapters: StoryChapterState[];
  /** The champions the chapters shown make friends of, in story order. */
  friends: StoryFriendState[];
  /** Chapters out that this app is too old to show, by number: "needs the new version". */
  needsUpdate: { order: number }[];
  /** Chapters announced but not out yet, by number, with their planned day if set. */
  upcoming: { order: number; date: string | null }[];
  /**
   * The server lets this account in at any level (its early-accounts.ts): the
   * app holds nothing back from it for its level. Missing for everyone else.
   */
  anyLevel?: boolean;
}

/**
 * The state an app is sent: the released chapters (in catalog order) cut
 * to what an app with `content` can draw (releases.ts), with their stages'
 * stars, what is open and what was claimed. The chapters it is too old
 * for, and those not out yet, go by their number only, never their ids.
 */
export function buildStoryState(
  progress: StoryProgress,
  releases: readonly StoryRelease[],
  content: number,
  catalog: StoryCatalog,
): StoryState {
  const rowOf = (c: StoryChapter) => releases.find((r) => r.chapter === c.id);
  const live = catalog.filter((c) => rowOf(c)?.released);
  const shows = (c: StoryChapter) => content >= contentNeeded(c, rowOf(c));
  const claims = new Set(progress.claims);
  return {
    content,
    needsUpdate: live.filter((c) => !shows(c)).map((c) => ({ order: c.order })),
    upcoming: catalog
      .filter((c) => rowOf(c) && !rowOf(c)!.released)
      .map((c) => ({ order: c.order, date: rowOf(c)!.date ?? null })),
    // Hearts count every stage that is out, also those this app can't show.
    friends: storyFriends(knownCatalog(live.filter(shows), content)).map(
      (champion) => ({
        champion,
        hearts: friendHearts(progress, champion, live),
      }),
    ),
    chapters: live.filter(shows).map((whole) => {
      const chapter = knownChapter(whole, content)!;
      return {
        id: chapter.id,
        open: chapterOpen(progress, whole, live),
        done: cleared(progress, whole.finale),
        stars: chapterStars(progress, whole),
        stages: chapter.stages.map((stage) => {
          const row = progress.stages.find((s) => s.id === stage.id);
          return {
            id: stage.id,
            open: stageOpen(progress, whole, stage, live),
            stars: row?.stars ?? 0,
            bestSeconds: row?.bestSeconds ?? null,
            clears: row?.clears ?? 0,
            claimed: claims.has(stageRef(stage.id)),
            encore: row?.encore ?? false,
          };
        }),
        chests: chapter.chests.map((c) => ({
          stars: c.stars,
          claimed: claims.has(chestRef(chapter.id, c.stars)),
        })),
      };
    }),
  };
}
