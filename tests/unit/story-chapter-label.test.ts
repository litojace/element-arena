// A chapter's line over its cards, and its title: the finale goes by its
// name (story/world/chapter-label.ts), one word everywhere, and never by a
// number.
import { afterEach, expect, it } from "vitest";
import { useLanguage } from "../../apps/client/src/i18n";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import {
  chapterLabel,
  chapterName,
} from "../../apps/client/src/story/world/chapter-label";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { FINALE_CHAPTER } from "../../packages/shared/src/story/drafts/finale";

afterEach(() => useLanguage(MESSAGES.en));

it("names a chapter by its number and element, the finale by its name", () => {
  expect(chapterLabel(STORY_CHAPTERS[0]!)).toBe("Chapter 1 · Earth");
  expect(chapterName(STORY_CHAPTERS[0]!)).toBe("A Mountain Doesn't Ask");
  expect(chapterLabel(FINALE_CHAPTER)).toBe("Finale");
  expect(chapterName(FINALE_CHAPTER)).toBe("The Eighth Note");
});

it.each(LOCALES)("never gives the finale a number ($id)", ({ id }) => {
  useLanguage(MESSAGES[id]);
  for (const words of [
    chapterLabel(FINALE_CHAPTER),
    chapterName(FINALE_CHAPTER),
  ])
    expect(words).toMatch(/^[^\d{}]+$/);
});
