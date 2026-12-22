/**
 * A comic that is only its last page (comic-caption.ts, nextChapterPage),
 * opened over the Lobby: chapter `next` to come, `open` or not yet.
 */
import { CHAPTER_1_OPENING } from "../../../apps/client/src/story/comic/chapters/chapter-1-opening";
import { nextChapterPage } from "../../../apps/client/src/story/comic/comic-caption";
import { openComic } from "../../../apps/client/src/story/comic/comic-screen";
import { setOpenChapters } from "../../../apps/client/src/story/next-chapter";

export function openEndCard(next: number, open: boolean) {
  setOpenChapters(open ? [next] : []);
  const page = nextChapterPage(next, {
    backdrop: "close",
    element: "shadow",
    width: 1,
    ms: 2500,
    actors: [],
  });
  void openComic(
    { ...CHAPTER_1_OPENING, pages: [page] },
    { champion: "voltkit", skin: null },
  );
}
