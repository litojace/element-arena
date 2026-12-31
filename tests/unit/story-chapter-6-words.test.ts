// Chapter 6's comic words (i18n/areas/story/c6-<language>.ts), checked from
// the words themselves: they can land before the comic that shows them.
import { describe, expect, it } from "vitest";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import type { Locale, MessageKey } from "../../apps/client/src/i18n/all";
import {
  COMICS,
  COMIC_LINE_MAX,
} from "../../apps/client/src/story/comic/comics";
import { storyC6 } from "../../apps/client/src/i18n/areas/story/c6-en";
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

  // The finale's "I was wrong." needs a player who never said what they
  // think of snuffing it: Lumiwick tells them the place because of that.
  it("no reply of yours says stop, snuff or catch", () => {
    const replies = COMICS.filter((c) => c.id.startsWith("ch6."))
      .flatMap((c) => c.pages)
      .flatMap((p) => p.replies ?? [])
      .map((r) => MESSAGES.en[r.line]);
    expect(replies.length).toBeGreaterThan(0);
    for (const line of replies)
      expect(line).not.toMatch(/\b(stop|snuff|catch)/i);
  });

  // A page that has been said stays whole on the screen: an answer left of
  // its question, no lower than it, is read first.
  it("each page reads from the left in the order it is said", () => {
    const wrong = COMICS.filter((c) => c.id.startsWith("ch6."))
      .flatMap((c) => c.pages.map((page) => ({ comic: c.id, page })))
      .flatMap(({ comic, page }) =>
        page.panels.flatMap(({ bubbles = [] }) =>
          bubbles.flatMap((later, i) =>
            bubbles
              .slice(0, i)
              .filter((b) => later.left < b.left - 5 && later.top <= b.top + 8)
              .map(
                (b) => `${comic}/${page.id}: ${later.line} before ${b.line}`,
              ),
          ),
        ),
      );
    expect(wrong).toEqual([]);
  });

  it("the two lines chapter 7 quotes stay word for word", () => {
    expect(MESSAGES.en["story.ch6.landing.whereYouStarted"]).toBe(
      "…Right below where you started.",
    );
    expect(MESSAGES.en["story.ch6.festival.dontLetThem"]).toBe(
      "Don't let them snuff it.",
    );
  });

  it("every line written for a comic is said in one", () => {
    const said = JSON.stringify(COMICS);
    // The second page of "Previously" waits for chapter 5's comics; the
    // Keeper's phase says its own (story.keeper, story.line).
    const waiting = /^story\.ch6\.(previously|before\.(yourFace|askIt))$/;
    const unsaid = (Object.keys(storyC6) as MessageKey[]).filter(
      (key) =>
        key.startsWith("story.ch6.") &&
        !waiting.test(key) &&
        !said.includes(`"${key}"`),
    );
    expect(unsaid).toEqual([]);
  });
});
