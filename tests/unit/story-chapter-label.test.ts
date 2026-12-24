// A chapter's line over its cards, and its title: the finale goes by its
// name (story/world/chapter-label.ts), one word everywhere, and never by a
// number.
import { afterEach, expect, it } from "vitest";
import { useLanguage } from "../../apps/client/src/i18n";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import {
  noteOf,
  regionName,
} from "../../apps/client/src/story/world/region-words";
import { stampMarkup } from "../../apps/client/src/story/world/stamp";
import {
  chapterLabel,
  chapterName,
} from "../../apps/client/src/story/world/chapter-label";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { FINALE_CHAPTER } from "../../packages/shared/src/story/chapters/finale";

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

it("keeps the finale's name and note to itself until it is won", () => {
  expect([regionName(8), noteOf(8)]).toEqual(["???", "?"]);
  expect([regionName(8, true), noteOf(8, true)]).toEqual([
    "The Eighth Note",
    "DO",
  ]);
  expect([regionName(1, true), noteOf(1, true)]).toEqual([
    regionName(1),
    noteOf(1),
  ]);
});

it("stamps the finale's DO on a colour of its own", () => {
  const stamp = (chapter: { order: number; keeper: string | null }) =>
    stampMarkup({ ...chapter, got: true, color: "green" });
  expect(stamp(FINALE_CHAPTER)).toContain("wm-stamp is-got is-finale");
  expect(stamp(STORY_CHAPTERS[0]!)).not.toContain("is-finale");
});

it.each(LOCALES)("gives the finale one name on every line ($id)", ({ id }) => {
  const words = MESSAGES[id];
  const { "story.finale.kicker": name, "story.finale.title": title } = words;
  for (const key of [
    "storymap.nextFinale",
    "storymap.nextFinale.soon",
  ] as const) {
    expect(words[key].toLowerCase()).toContain(name.toLowerCase());
    expect(words[key]).toContain(title);
  }
});
