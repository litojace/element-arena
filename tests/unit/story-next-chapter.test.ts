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
import { chapterTitle } from "../../apps/client/src/story/world/region-words";
import { WORLD_REGIONS } from "../../apps/client/src/story/world/world-regions";

const page = nextChapterPage(2);
const [panel] = page.panels;
const caption = () => panelCaption(panel, (line) => line)!.text;

afterEach(() => {
  setOpenChapters([]);
  useLanguage(MESSAGES.en);
});

describe("a chapter's last page", () => {
  it("names the chapter to come, and says it is coming until it is open", () => {
    expect(page.id).toBe("next");
    // By its title, or by its region's name in a build without it.
    const title = chapterTitle(2);
    expect(caption()).toBe(`Chapter 2 · ${title} · Coming soon`);
    setOpenChapters([1]);
    expect(caption()).toContain("Coming soon");
    setOpenChapters([1, 2]);
    expect(caption()).toBe(`Next: Chapter 2 · ${title}`);
  });

  it("names the finale after the last chapter, never the map's ???", () => {
    const [last] = nextChapterPage(8).panels;
    const said = () => panelCaption(last, (line) => line)!.text;
    expect(said()).toBe("Finale · The Eighth Note · Coming soon");
    setOpenChapters([7, 8]);
    expect(said()).toBe("Next: the finale · The Eighth Note");
  });

  it("brings its own panel, and takes what the chapter gives it", () => {
    expect(panel).toMatchObject({ backdrop: "close", width: 1, actors: [] });
    const [own] = nextChapterPage(3, { element: "shadow", ms: 900 }).panels;
    expect(own).toEqual({
      ...panel,
      element: "shadow",
      ms: 900,
      nextChapter: 3,
    });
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

  it("fits a caption and names every region, in every language, out or not", () => {
    for (const { id } of LOCALES) {
      useLanguage(MESSAGES[id]);
      for (const { order } of WORLD_REGIONS.filter((r) => r.order > 1))
        for (const open of [[], [order]]) {
          setOpenChapters(open);
          const { panels } = nextChapterPage(order);
          const { text } = panelCaption(panels[0], (line) => line)!;
          expect(text.length, `${id} ${text}`).toBeLessThanOrEqual(80);
          expect(text, id).not.toContain("{");
          expect(text, id).not.toContain("???");
        }
    }
  });
});
