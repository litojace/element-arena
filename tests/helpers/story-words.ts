/**
 * Which stages or chapters a language has story words for (`story.name.`,
 * `story.why.`, `story.win.`, `story.sofar.`), for the tests that hold those
 * words to the catalog.
 *
 * A chapter's words can reach main before its stages do (chapter 5's did,
 * #1615), so they are told apart: `inGame` are those of chapters the catalog
 * has, which must match it exactly, and `early` those of a chapter it hasn't
 * yet, which must at least be a chapter the story plans.
 */
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";

/** A chapter's id, as StoryChapterId's comment lists them (story/types.ts). */
const PLANNED = /^(?:c[1-7]|finale)$/;

export function storyWordIds(lines: object, prefix: string) {
  const inCatalog = new Set<string>(STORY_CHAPTERS.map((c) => c.id));
  const inGame: string[] = [];
  const early: string[] = [];
  for (const key of Object.keys(lines)) {
    if (!key.startsWith(prefix)) continue;
    const id = key.slice(prefix.length);
    const chapter = id.split(/[-.]/)[0];
    if (inCatalog.has(chapter)) inGame.push(id);
    else if (PLANNED.test(chapter)) early.push(id);
    else throw new Error(`${key}: the story has no chapter "${chapter}"`);
  }
  return { inGame, early };
}
