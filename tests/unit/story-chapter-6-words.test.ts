// Chapter 6's comic words (i18n/areas/story/c6-<language>.ts), checked from
// the words themselves: they can land before the comic that shows them.
import { describe, expect, it } from "vitest";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import type { Locale, MessageKey } from "../../apps/client/src/i18n/all";
import { COMIC_LINE_MAX } from "../../apps/client/src/story/comic/comics";
import { quipWidth } from "../../apps/client/src/lobby-quips";

const wide = (lang: Locale) => ["zh-Hans", "ja", "ko"].includes(lang);
const keys = (Object.keys(MESSAGES.en) as MessageKey[]).filter((k) =>
  k.startsWith("story.ch6."),
);

/** "To snuff": said of a flame and of the wrong note (chapter-6.md, 12). */
const SNUFF: Record<Locale, RegExp> = {
  en: /snuff/,
  vi: /dập tắt/,
  es: /apag/,
  "zh-Hans": /灭/,
  ja: /消/,
  ko: /[꺼끄]/,
};

describe("chapter 6's words", () => {
  it("each fits three lines of a panel in every language", () => {
    expect(keys.length).toBeGreaterThan(50);
    const tooLong = LOCALES.flatMap(({ id: lang }) =>
      keys
        .map((key) => ({ lang, key, line: MESSAGES[lang][key] }))
        .filter((l) => quipWidth(l.line, wide(lang)) > COMIC_LINE_MAX),
    );
    expect(tooLong).toEqual([]);
  });

  it("the clue and the last plea say one verb for snuffing the note", () => {
    for (const { id: lang } of LOCALES)
      for (const key of [
        "story.ch6.terrace.snuffIt",
        "story.ch6.festival.dontLetThem",
      ] as const)
        expect(MESSAGES[lang][key], `${lang} ${key}`).toMatch(SNUFF[lang]);
  });
});
