/**
 * Where a reader is in a comic, and the steps that move it: pure, so the
 * screen (comic-screen.ts) only draws what this says and the unit test
 * walks every path (tests/unit/story-comic.test.ts).
 *
 * A step shows the page's next panel; once a page's panels are all shown,
 * its replies wait for a pick (or Next goes on), and the next page follows.
 * Back takes the last step back, across pages too. A page that only
 * follows one reply (`after`) is on the path while that reply is picked.
 */
import type { Comic, ComicPage } from "./comic-types";

export interface ReaderState {
  /** Index into the comic's pages. */
  page: number;
  /** Panels of that page shown so far (1 or more). */
  shown: number;
  /** The reply picked on each page that has replies, by page id. */
  picked: Readonly<Record<string, string>>;
  done: boolean;
}

export const startReading = (): ReaderState => ({
  page: 0,
  shown: 1,
  picked: {},
  done: false,
});

const replyIds = (comic: Comic) =>
  new Map(
    comic.pages.flatMap((p) => (p.replies ?? []).map((r) => [r.id, p.id])),
  );

/** Whether a page is read on this path: its reply, if any, was picked. */
function onPath(comic: Comic, page: ComicPage, picked: ReaderState["picked"]) {
  if (!page.after) return true;
  const asker = replyIds(comic).get(page.after);
  return asker !== undefined && picked[asker] === page.after;
}

/** The pages read on this path, in order (for "2 / 3"). */
export function pagesOnPath(comic: Comic, s: ReaderState): ComicPage[] {
  return comic.pages.filter((p) => onPath(comic, p, s.picked));
}

const pageAt = (comic: Comic, s: ReaderState) => comic.pages[s.page];

/** The page's panels are all shown and it asks a reply not yet picked. */
export function waitsForReply(comic: Comic, s: ReaderState) {
  const page = pageAt(comic, s);
  return (
    !s.done &&
    s.shown >= page.panels.length &&
    !!page.replies?.length &&
    !s.picked[page.id]
  );
}

/** The page's replies are on show (picked or not). */
export function showsReplies(comic: Comic, s: ReaderState) {
  const page = pageAt(comic, s);
  return !s.done && s.shown >= page.panels.length && !!page.replies?.length;
}

function nextPage(comic: Comic, s: ReaderState): ReaderState {
  for (let i = s.page + 1; i < comic.pages.length; i++)
    if (onPath(comic, comic.pages[i], s.picked))
      return { ...s, page: i, shown: 1 };
  return { ...s, done: true };
}

/** One step on: the next panel, or the next page. A reply waits for a pick. */
export function stepOn(comic: Comic, s: ReaderState): ReaderState {
  if (s.done) return s;
  if (s.shown < pageAt(comic, s).panels.length)
    return { ...s, shown: s.shown + 1 };
  if (waitsForReply(comic, s)) return s;
  return nextPage(comic, s);
}

/** Pick a reply on the page showing them, and go on. */
export function pick(comic: Comic, s: ReaderState, reply: string) {
  const page = pageAt(comic, s);
  if (!showsReplies(comic, s) || !page.replies!.some((r) => r.id === reply))
    throw new Error(
      `comic ${comic.id}: reply "${reply}" is not on page "${page.id}" now`,
    );
  return nextPage(comic, {
    ...s,
    picked: { ...s.picked, [page.id]: reply },
  });
}

/** Whether there is a step to take back. */
export const canStepBack = (s: ReaderState) =>
  !s.done && (s.page > 0 || s.shown > 1);

/** One step back: hide the last panel, or the page before, all shown. */
export function stepBack(comic: Comic, s: ReaderState): ReaderState {
  if (!canStepBack(s)) return s;
  if (s.shown > 1) return { ...s, shown: s.shown - 1 };
  for (let i = s.page - 1; i >= 0; i--)
    if (onPath(comic, comic.pages[i], s.picked))
      return { ...s, page: i, shown: comic.pages[i].panels.length };
  return s;
}

/**
 * The page whose song plays now (comic-music.ts), if any: the last page
 * with a song at or before this one on the path, while no reply has been
 * picked on it or since. Going back before its page, or a pick, ends it.
 */
export function songPage(comic: Comic, s: ReaderState): ComicPage | undefined {
  if (s.done) return undefined;
  for (let i = s.page; i >= 0; i--) {
    const page = comic.pages[i];
    if (!onPath(comic, page, s.picked)) continue;
    if (page.replies?.length && s.picked[page.id]) return undefined;
    if (page.song) return page;
  }
  return undefined;
}
