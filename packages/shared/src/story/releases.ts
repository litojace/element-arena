/**
 * Which app knows which story content (docs/story/06-review.md, point 5).
 *
 * The iPhone app carries its own copy of the game and falls behind the
 * server until the player updates (docs/ios-app.md). A chapter's comic,
 * map, words and art are client code, so an app that predates a chapter,
 * a stage or a reward item can't draw it, and must never be offered it.
 *
 * Each app build says which story content it carries: the
 * `STORY_CONTENT_VERSION` it was built with, sent with every story request
 * (`?content=`). Every chapter, stage and reward item names the version
 * that first carried it (`since`), and the server shows an app only what
 * is no newer than what the app says. An app that sends nothing (every
 * app built before story mode) knows nothing, and is shown nothing.
 *
 * The rule for changing content: raise `STORY_CONTENT_VERSION` in the same
 * change that adds a row an app must draw, and give the new row that
 * version. A row an app build has already shipped with never changes what
 * an app must draw: a changed stage is a new stage id.
 */
import type {
  StoryCatalog,
  StoryChapter,
  StoryReward,
  StoryRewardThing,
} from "./types.js";

/** The story content this build carries (the newest `since` in the catalog). */
export const STORY_CONTENT_VERSION = 1;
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
 * The part of a chapter an app with `content` can draw: its stages and
 * reward items no newer than that, or undefined when the chapter itself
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
  };
}

/** The chapters, of those given, an app with `content` can draw (each cut by knownChapter). */
export const knownCatalog = (catalog: StoryCatalog, content: number) =>
  catalog
    .map((c) => knownChapter(c, content))
    .filter((c): c is StoryChapter => !!c);
