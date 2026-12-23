/**
 * The chapter after this one, as a comic's last page names it: "Next:
 * Chapter 3 · …" when this player can open it, "… · Coming soon" when not.
 * Which chapters are open is the server's to say: the world map, where
 * every comic is read, tells this each time it loads (setOpenChapters).
 */
import { t } from "../i18n";
import { chapterTitle } from "./world/region-words";

let open: ReadonlySet<number> = new Set();

/** The chapters this player can open now, by number. */
export function setOpenChapters(chapters: Iterable<number>) {
  open = new Set(chapters);
}

export function nextChapterCaption(chapter: number) {
  const line = open.has(chapter)
    ? "storymap.nextChapter"
    : "storymap.nextChapter.soon";
  return { line, text: t(line, { n: chapter, title: chapterTitle(chapter) }) };
}
