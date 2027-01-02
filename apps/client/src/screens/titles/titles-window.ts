import { idle } from "../../svg-raster";

/**
 * Two hundred titles in the list, and only those near the screen drawn: the
 * rows stand in blocks of a known height (`.tl-block`), and a block draws
 * nothing until it has `is-drawn`. Every row is in the page from the start,
 * since adding elements makes the browser check the whole page's styles
 * again. (Never `content-visibility`: Safari left such cards blank,
 * tests/unit/no-content-visibility.test.ts.)
 */
/** How far past the list's foot a new list is drawn, in its own heights. */
const AHEAD = 0.5;
/** The longest a block waits for a quiet moment, in ms. */
const WAIT = 400;
/** A list still this long, in ms, is not being flung. */
const REST = 150;

const undrawn = (list: HTMLElement) =>
  Array.from(list.querySelectorAll<HTMLElement>(".tl-block:not(.is-drawn)"));
const draw = (block: HTMLElement) => block.classList.add("is-drawn");
/** How far a block is from what the list shows (0: in sight). */
const away = (list: HTMLElement, block: HTMLElement) =>
  Math.max(
    0,
    block.offsetTop - (list.scrollTop + list.clientHeight),
    list.scrollTop - (block.offsetTop + block.offsetHeight),
  );
function nearest(list: HTMLElement) {
  let best: HTMLElement | undefined,
    least = Infinity;
  for (const block of undrawn(list)) {
    const d = away(list, block);
    if (d < least) [best, least] = [block, d];
  }
  return best;
}

export function titlesWindow(listNow: () => HTMLElement | null) {
  /** What the list shows now: another kind starts from nothing drawn. */
  let showing: string | null = null;
  let filling = false;
  let scrolledAt = 0;

  /** All of them, the nearest first, one at each quiet moment, so a later
   *  fling finds them drawn. While the list moves, scrolled() draws. */
  async function fill() {
    if (filling) return;
    filling = true;
    for (;;) {
      await idle(WAIT);
      if (performance.now() - scrolledAt < REST) {
        await new Promise((rested) => setTimeout(rested, REST));
        continue;
      }
      const list = listNow(),
        next = list && nearest(list);
      if (!next) break;
      draw(next);
    }
    filling = false;
  }
  return {
    /** After every render of the card, with what its list shows. */
    rendered(kind: string) {
      const list = listNow();
      if (!list) {
        showing = null;
        return;
      }
      if (kind !== showing) {
        showing = kind;
        for (const block of Array.from(list.querySelectorAll(".tl-block")))
          block.classList.remove("is-drawn");
        list.scrollTop = 0;
      }
      // The same function each time, so it is listened for once.
      list.addEventListener("scroll", scrolled, { passive: true });
      for (const block of undrawn(list).filter(
        (b) => away(list, b) <= list.clientHeight * AHEAD,
      ))
        draw(block);
      void fill();
    },
  };
  /** A fling faster than the drawing: one block a frame, the nearest; the
   *  ones it has passed are bare rows for a moment, never a stutter. */
  function scrolled(event: Event) {
    scrolledAt = performance.now();
    const next = nearest(event.currentTarget as HTMLElement);
    if (next) draw(next);
  }
}
