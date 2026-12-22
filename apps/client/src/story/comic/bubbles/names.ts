/**
 * Whose name is lettered over which bubble: a speaker's first line in a
 * comic, as a reader meets it. (Where a tail alone can't say who speaks,
 * the name shows again: placement.ts. A screen reader hears it on every
 * line: panel-bubbles.ts.)
 */
import type { Comic, ComicBubble, ComicPage } from "../comic-types";

export const speakersOf = (b: ComicBubble) =>
  b.with ? [b.who, b.with] : [b.who];

/** The bubbles whose speaker hasn't spoken on any page read before. */
export function firstLines(comic: Comic): ReadonlySet<ComicBubble> {
  const out = new Set<ComicBubble>();
  /** Who has spoken, on the pages everyone reads and after each reply. */
  const heard = new Map<string | undefined, Set<string>>();
  const heardOn = ({ after }: ComicPage) => {
    let set = heard.get(after);
    if (!set) heard.set(after, (set = new Set()));
    return set;
  };
  for (const page of comic.pages) {
    const here = heardOn(page);
    const before = heard.get(undefined);
    for (const bubble of page.panels.flatMap((p) => p.bubbles ?? []))
      for (const who of speakersOf(bubble)) {
        if (!here.has(who) && !before?.has(who)) out.add(bubble);
        here.add(who);
      }
  }
  return out;
}
