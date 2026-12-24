/**
 * Whom a comic's bubble hangs over once its page has settled. The tail says
 * who speaks, but the eye takes the figure under the words first:
 *
 * - the first of a speaker's joined bubbles has no tail (it is the next one's),
 *   so without a name over it it hangs over nobody but its speaker;
 * - one with a tail may lean over a neighbour, never over you: you don't speak
 *   in bubbles.
 *
 * A chapter joins by its comics' start in HELD, which also holds the tail its
 * first bubble has until the next one comes (comic-bubble-problems.ts).
 */
import type { Page } from "@playwright/test";

export const HELD = ["ch2.", "ch4.", "c8."];
/** Pages whose bubble leans over you on purpose, its tail on its speaker. */
const LEANS_OVER_YOU: Record<string, string> = {
  "c8.reveal/this-side": "you sit small in the ring, right by Wombolder",
  "c8.bump/nobody-move": "any further right it covers Snoozaku's face",
};
/** A bubble's middle this near a figure's, in its widths, is over it. */
const OVER = 0.3;

export function bubbleOverProblems(page: Page) {
  return page.evaluate(
    ({ held, over, leans }) => {
      const comic = document.querySelector<HTMLElement>(".story-comic")!;
      if (!held.some((start) => comic.dataset.comic?.startsWith(start)))
        return [];
      const { comic: id, page } = comic.dataset;
      const mayLean = leans.includes(`${id}/${page}`);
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
            if (tailless || (other.who === "you" && !mayLean))
              out.push(
                `${who}'s bubble hangs over ${other.who}: ${bubble.querySelector(".sc-words")!.textContent!.slice(0, 40)}`,
              );
        }
      }
      return out;
    },
    { held: HELD, over: OVER, leans: Object.keys(LEANS_OVER_YOU) },
  );
}
