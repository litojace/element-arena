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

/** The finale's place after the seven chapters (world-regions.ts). */
const FINALE = 8;

export function nextChapterCaption(chapter: number) {
  const soon = !open.has(chapter);
  // The map keeps the finale's name to itself ("???"): these lines say it.
  if (chapter === FINALE) {
    const line = soon ? "storymap.nextFinale.soon" : "storymap.nextFinale";
    return { line, text: t(line) };
  }
  const line = soon ? "storymap.nextChapter.soon" : "storymap.nextChapter";
  return { line, text: t(line, { n: chapter, title: chapterTitle(chapter) }) };
}
