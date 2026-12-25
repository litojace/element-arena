/**
 * The words in the room a screen has: nothing is ever cut. Names shrink to
 * their line, the buttons close up, and when a match brings more than
 * fits, what matters least goes to Details first.
 */
import type { EndView } from "../end/view";
import { WHOLE, type Moved } from "./words-markup";

/** The title and the medals' names, each on its one line: at the largest
 *  size, up to the stylesheet's, at which it fits. */
function fitNames(words: HTMLElement) {
  for (const name of Array.from(
    words.querySelectorAll<HTMLElement>("h2, .rx-moments b"),
  )) {
    name.style.fontSize = "";
    const room = name.clientWidth,
      wide = name.scrollWidth,
      size = parseFloat(getComputedStyle(name).fontSize);
    if (wide > room)
      name.style.fontSize = `${Math.floor((size * room) / wide)}px`;
  }
}

/** The gold button's slant may stand this far past its box. */
const SLANT = 2;
/** Long words need the room: first the small buttons give up some of theirs,
 *  then the gold one is smaller; its icon goes last. */
const TIGHTER = ["is-tight", "is-tightest", "is-bare"];
export function fitFoot(foot: HTMLElement) {
  foot.classList.remove(...TIGHTER);
  for (const step of TIGHTER) {
    if (foot.scrollWidth <= foot.clientWidth + SLANT) return;
    foot.classList.add(step);
  }
}

const paid = (words: HTMLElement) =>
  words.querySelector<HTMLElement>(".rx-paid")!;
const overflows = (el: HTMLElement) => el.scrollHeight > el.clientHeight + 1;
/** With nothing paid that part is as tall as its words: the whole is not. */
const tooMany = (words: HTMLElement) =>
  overflows(paid(words)) || overflows(words);

/**
 * Writes the words, and says what of them went to Details: the note first;
 * then all are smaller; then a story's goals are their stars alone; then a
 * chest closes up. More than that (no stage today gives it) scrolls. A note with something to
 * press (practice, an easier bot) is no use unseen: all are smaller first.
 */
export function fitWords(
  words: HTMLElement,
  view: EndView,
  write: (moved: Moved) => void,
): Moved {
  let moved = WHOLE;
  const put = (now: Moved) => {
      moved = now;
      write(moved);
      fitNames(words);
    },
    noteAway = () => view.note && put({ ...moved, note: true }),
    smaller = () => {
      words.classList.add("is-tight");
      fitNames(words);
    },
    steps = [
      ...(view.note?.offers ? [smaller, noteAway] : [noteAway, smaller]),
      () => view.story && put({ ...moved, goals: true }),
      () => view.story?.chests.length && words.classList.add("is-tightest"),
      () => paid(words).classList.add("is-long"),
    ];
  words.classList.remove("is-tight", "is-tightest");
  put(moved);
  // The same words in another room are not written again.
  paid(words).classList.remove("is-long");
  for (const step of steps) {
    if (!tooMany(words)) break;
    step();
  }
  return moved;
}
