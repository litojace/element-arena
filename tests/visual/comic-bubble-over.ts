/**
 * Whom a comic's bubble hangs over once its page has settled. The tail says
 * who speaks, but the eye takes the figure under the words first:
 *
 * - the first of a speaker's joined bubbles has no tail (it is the next one's),
 *   so without a name over it it hangs over nobody but its speaker;
 * - one with a tail may lean over a neighbour, never over you: you don't speak
 *   in bubbles.
 *
 * A chapter joins by its comics' start in HELD, and in HELD_AT_WIDTHS once its
 * pages keep to it with letters 2% narrower and wider too
 * (comic-bubble-widths.ts).
 */
import type { Page } from "@playwright/test";

export const HELD = ["ch2.", "ch4.", "ch5.", "ch6.", "ch7."];
/** Chapters 2 and 4 come in once three pages have more room: ch2.idol's
 *  not-related (Vietnamese), ch2.ending's sorry and ch4.captain's keep-moving
 *  (both Japanese). */
export const HELD_AT_WIDTHS = ["ch5.", "ch6.", "ch7."];
/** A bubble's middle this near a figure's, in its widths, is over it. */
const OVER = 0.3;

export function bubbleOverProblems(
  page: Page,
  chapters: readonly string[] = HELD,
) {
  return page.evaluate(
    ({ held, over }) => {
      const comic = document.querySelector<HTMLElement>(".story-comic")!;
      if (!held.some((start) => comic.dataset.comic?.startsWith(start)))
        return [];
      const middle = (r: DOMRect) => r.x + r.width / 2;
      const out: string[] = [];
      for (const panel of comic.querySelectorAll(
        ".sc-page.is-current .sc-panel",
      )) {
        const frame = panel.getBoundingClientRect();
        const figures = [...panel.querySelectorAll<HTMLElement>(".sc-actor")]
          .filter((f) => Number(getComputedStyle(f).opacity) >= 0.1)
          .map((f) => ({ who: f.dataset.who, box: f.getBoundingClientRect() }))
          // (The camera may have left them below the picture.)
          .filter(({ box }) => box.y + box.height / 2 < frame.bottom);
        const bubbles = [...panel.querySelectorAll<HTMLElement>(".sc-bubble")];
        for (const [i, bubble] of bubbles.entries()) {
          const { who, from } = bubble.dataset;
          const next = bubbles[i + 1]?.dataset;
          const tailless =
            next?.who === who &&
            next?.from === from &&
            !bubble.classList.contains("is-named");
          const box = bubble.getBoundingClientRect();
          const under = figures.filter(
            (f) =>
              Math.abs(middle(f.box) - middle(box)) < f.box.width * over &&
              f.box.y + f.box.height / 2 > box.y + box.height / 2,
          );
          if (under.some((f) => f.who === who)) continue;
          for (const other of under)
            if (tailless || other.who === "you")
              out.push(
                `${who}'s bubble hangs over ${other.who}: ${bubble.querySelector(".sc-words")!.textContent!.slice(0, 40)}`,
              );
        }
      }
      return out;
    },
    { held: chapters, over: OVER },
  );
}
