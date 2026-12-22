// A chapter's last comic page (apps/client/src/story/next-chapter.ts): the
// chapter that comes next, "Coming soon" only while this player can't open it.
import { afterEach, describe, expect, it } from "vitest";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import { useLanguage } from "../../apps/client/src/i18n";
import {
  nextChapterPage,
  panelCaption,
} from "../../apps/client/src/story/comic/comic-caption";
import { comicLines } from "../../apps/client/src/story/comic/comics";
import { CHAPTER_1_OPENING } from "../../apps/client/src/story/comic/chapters/chapter-1-opening";
import {
  panelMs,
  readingMs,
} from "../../apps/client/src/story/comic/comic-timing";
import { setOpenChapters } from "../../apps/client/src/story/next-chapter";

const page = nextChapterPage(2, {
  backdrop: "close",
  width: 1,
  ms: 2500,
  actors: [],
});
const [panel] = page.panels;
const caption = () => panelCaption(panel, (line) => line)!.text;

afterEach(() => {
  setOpenChapters([]);
  useLanguage(MESSAGES.en);
});

describe("a chapter's last page", () => {
  it("names the chapter to come, and says it is coming until it is open", () => {
    expect(page.id).toBe("next");
    expect(caption()).toBe("Chapter 2 · Pearlwater Shallows · Coming soon");
    setOpenChapters([1]);
    expect(caption()).toContain("Coming soon");
    setOpenChapters([1, 2]);
    expect(caption()).toBe("Next: Chapter 2 · Pearlwater Shallows");
  });

  it("is a caption like any other: in time, and in no list of fixed lines", () => {
    expect(panel.captionAt).toBe(500);
    expect(panelMs(panel, (line) => line)).toBe(500 + readingMs(caption()));
    expect(comicLines({ ...CHAPTER_1_OPENING, pages: [page] })).toEqual([]);
    expect(
      panelCaption({ caption: "story.ch1.title" }, () => "One Night"),
    ).toEqual({ text: "One Night", line: "story.ch1.title" });
    expect(panelCaption({}, (line) => line)).toBeUndefined();
  });

  it("fits a caption in every language", () => {
    for (const { id } of LOCALES) {
      useLanguage(MESSAGES[id]);
      for (let chapter = 2; chapter <= 8; chapter++) {
        const { nextChapter: _, ...rest } = panel;
        const { panels } = nextChapterPage(chapter, rest);
        const { text } = panelCaption(panels[0], (line) => line)!;
        expect(text.length, `${id} ${text}`).toBeLessThanOrEqual(80);
        expect(text, id).not.toContain("{");
      }
    }
  });
});
