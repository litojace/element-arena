/**
 * Every way through a comic: each reply picked in turn, walked with the
 * reader the game uses (comic-reader.ts), so a branch is read as it is shown
 * and never only in the source.
 */
import {
  pick,
  startReading,
  stepOn,
  waitsForReply,
  type ReaderState,
} from "../../apps/client/src/story/comic/comic-reader";
import type {
  Comic,
  ComicPage,
} from "../../apps/client/src/story/comic/comic-types";

export interface Way {
  /** The replies picked, in order. */
  picks: string[];
  /** The pages read, in order. */
  pages: ComicPage[];
}

export function everyWay(comic: Comic): Way[] {
  const go = (state: ReaderState, way: Way): Way[] => {
    let s = state;
    const pages = [...way.pages];
    while (!s.done) {
      const page = comic.pages[s.page];
      if (pages.at(-1) !== page) pages.push(page);
      if (waitsForReply(comic, s))
        return page.replies!.flatMap((r) =>
          go(pick(comic, s, r.id), { picks: [...way.picks, r.id], pages }),
        );
      s = stepOn(comic, s);
    }
    return [{ picks: way.picks, pages }];
  };
  return go(startReading(), { picks: [], pages: [] });
}
