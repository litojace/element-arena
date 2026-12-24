/**
 * Which app knows which story content (docs/story/06-review.md, point 5).
 *
 * The iPhone app carries its own copy of the game and falls behind the
 * server until the player updates (docs/ios-app.md). A chapter's comic,
 * map, words and art are client code, so an app that predates a chapter,
 * a stage or a reward item can't draw it, and must never be offered it.
 *
 * Each app build says which story content it carries: the
 * `STORY_CONTENT` it was built with, sent with every story request
 * (`?content=`). Every chapter, stage and reward item names the version
 * that first carried it (`since`), and the server shows an app only what
 * is no newer than what the app says. An app that sends nothing (every
 * app built before story mode) knows nothing, and is shown nothing.
 *
 * The rule for changing content: raise `STORY_CONTENT` in the same
 * change that adds a row an app must draw, and give the new row that
 * version. A row an app build has already shipped with never changes what
 * an app must draw: a changed stage is a new stage id.
 */
import type {
  StoryCatalog,
  StoryChapter,
  StoryChapterId,
  StoryReward,
  StoryRewardThing,
} from "./types.js";

/** The story content this build carries (the newest `since` in the catalog). */
export const STORY_CONTENT = 1;
/** The query parameter an app names its content version in. */
export const STORY_CONTENT_PARAM = "content";

/** An app's content version from a request: 0 (knows nothing) when absent or not a version. */
export function storyContentOf(raw: unknown): number {
  if (typeof raw !== "string" || !/^\d{1,6}$/.test(raw)) return 0;
  return Number(raw);
}

const knownThings = (
  things: readonly StoryRewardThing[] | undefined,
  content: number,
) => things?.filter((t) => t.since <= content);
const knownReward = (reward: StoryReward, content: number): StoryReward => ({
  ...reward,
  ...(reward.titles ? { titles: knownThings(reward.titles, content) } : {}),
  ...(reward.items ? { items: knownThings(reward.items, content) } : {}),
});

/**
 * The part of a chapter an app with `content` can draw: its stages (with
 * their friendship rows) and reward items no newer than that, or undefined when the chapter itself
 * is newer.
 */
export function knownChapter(
  chapter: StoryChapter,
  content: number,
): StoryChapter | undefined {
  if (chapter.since > content) return undefined;
  return {
    ...chapter,
    stages: chapter.stages
      .filter((s) => s.since <= content)
      .map((s) => ({ ...s, firstClear: knownReward(s.firstClear, content) })),
    chests: chapter.chests.map((c) => ({
      ...c,
      reward: knownReward(c.reward, content),
    })),
    friends: chapter.friends.filter((f) =>
      chapter.stages.some((s) => s.id === f.stage && s.since <= content),
    ),
  };
}

/** The chapters, of those given, an app with `content` can draw (each cut by knownChapter). */
export const knownCatalog = (catalog: StoryCatalog, content: number) =>
  catalog
    .map((c) => knownChapter(c, content))
    .filter((c): c is StoryChapter => !!c);

/**
 * One row of the server's release list (apps/server/src/story/releases.ts):
 * a chapter, whether it is out, the day it is planned for (US Pacific,
 * "2027-01-15"; shown while it isn't out yet, so it can move without an
 * app release), and a content version apps must carry for it above the
 * chapter's own `since` (to hold a chapter back from a build that draws it
 * wrong).
 */
export interface StoryRelease {
  chapter: StoryChapterId;
  released: boolean;
  date?: string;
  minContent?: number;
}

/** The content version an app needs to be shown a chapter. */
export const contentNeeded = (chapter: StoryChapter, release?: StoryRelease) =>
  Math.max(chapter.since, release?.minContent ?? 0);

/**
 * What is wrong with a release list, one line each: every row a chapter of
 * the catalog, the rows the catalog's first chapters in order, the
 * released rows before the others (a chapter opens only after the one
 * before it, so a gap would never open), and dates as US Pacific days.
 */
export function storyReleaseProblems(
  releases: readonly StoryRelease[],
  catalog: StoryCatalog,
): string[] {
  const out: string[] = [];
  releases.forEach((row, i) => {
    const r = `release row ${i + 1} (${row.chapter})`;
    if (!catalog.some((c) => c.id === row.chapter))
      out.push(`${r}: not a chapter of the catalog`);
    else if (catalog[i]?.id !== row.chapter)
      out.push(
        `${r}: out of order, place ${i + 1} is ${catalog[i]?.id ?? "nothing"}`,
      );
    if (row.released && i > 0 && !releases[i - 1].released)
      out.push(`${r}: released after a chapter that isn't`);
    if (row.date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(row.date))
      out.push(`${r}: its date ${row.date} is not a day like 2027-01-15`);
  });
  return out;
}
