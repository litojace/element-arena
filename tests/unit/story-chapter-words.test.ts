// Each chapter's comic words (i18n/areas/story/c<n>-<language>.ts), checked
// from the words themselves: a chapter's words can land before its comic
// does, and until then no comic's own test reads them.
import { describe, expect, it } from "vitest";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import type { MessageKey } from "../../apps/client/src/i18n";
import { COMIC_LINE_MAX } from "../../apps/client/src/story/comic/comics";
import { quipWidth } from "../../apps/client/src/lobby-quips";

const wide = (lang: string) => ["zh-Hans", "ja", "ko"].includes(lang);
const comicKeys = (Object.keys(MESSAGES.en) as MessageKey[]).filter((k) =>
  /^story\.ch\d+\./.test(k),
);

describe("the chapters' comic words", () => {
  it("each fits three lines of a panel in every language", () => {
    expect(comicKeys.length).toBeGreaterThan(0);
    const tooLong = LOCALES.flatMap(({ id: lang }) =>
      comicKeys
        .map((key) => ({ lang, key, line: MESSAGES[lang][key] }))
        .filter((l) => quipWidth(l.line, wide(lang)) > COMIC_LINE_MAX),
    );
    expect(tooLong).toEqual([]);
  });

  it("Astrabun's goodbye in chapter 4 is its Lobby line, in every language", () => {
    for (const { id: lang } of LOCALES)
      expect(
        MESSAGES[lang]["story.ch4.opening.anyway"].endsWith(
          MESSAGES[lang]["quips.astrabun.blink"],
        ),
        lang,
      ).toBe(true);
  });
});
