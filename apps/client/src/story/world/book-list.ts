/**
 * The Notebook's long list: a chapter's comics (ten and more), or "So far".
 * It scrolls by itself, so the stamp and the star chests beside it stay in
 * sight; its edges fade where more is hidden (ui/scroll-edges.ts), and it
 * keeps its place when the same page is drawn again (a comic just read).
 */
import { watchScrollEdges } from "../../ui/scroll-edges";

const LIST = ".wm-comics, .wm-sofar";

export interface BookPlace {
  page: string;
  top: number;
}
export interface BookList {
  /** Where the player is, to read before the page is drawn again. */
  place(): BookPlace;
  stop(): void;
}

/** The list on show in `layer`, as `page`; back at `was` if it is that page. */
export function mountBookList(
  layer: HTMLElement,
  page: string,
  was?: BookPlace,
): BookList | undefined {
  const list = layer.querySelector<HTMLElement>(LIST);
  if (!list) return undefined;
  if (was?.page === page) list.scrollTop = was.top;
  return {
    place: () => ({ page, top: list.scrollTop }),
    stop: watchScrollEdges(list),
  };
}
