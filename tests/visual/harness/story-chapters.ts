/**
 * Chapters this build doesn't have yet, with their words: how a spec sees a
 * screen that fills up as the story goes on. They stand in the catalog and in
 * the page's language from then on.
 */
import { ENGLISH, locale, useLanguage } from "../../../apps/client/src/i18n";
import { MESSAGES } from "../../../apps/client/src/i18n/all";
import { STORY_CHAPTERS } from "../../../packages/shared/src/story/catalog";
import type { StoryChapter } from "../../../packages/shared/src/story/types";

export function addChapters(
  chapters: StoryChapter[],
  words: Record<string, string>,
) {
  (STORY_CHAPTERS as StoryChapter[]).push(...chapters);
  // English has every key there is (i18n/index.ts, translated).
  const english = ENGLISH as Record<string, string>;
  for (const key in words) english[key] ??= words[key];
  useLanguage({ ...MESSAGES[locale()], ...words });
}
