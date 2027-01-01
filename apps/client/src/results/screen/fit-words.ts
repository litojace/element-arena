/**
 * The words in the room a screen has: nothing is ever cut. Names shrink to
 * their line, the buttons close up, and when a match brings more than
 * fits, what matters least goes to Details first.
 */
import type { EndView } from "../end/view";
import { WHOLE, type Moved } from "./words-markup";

/**
 * One line at the largest size, up to the stylesheet's, at which it fits. A
 * browser may round each letter's width, so a line doesn't shrink quite as
 * its size does: it is measured again until it fits (3 px over on a desktop,
 * the CI run 52059441633).
 */
export function fitLine(line: HTMLElement) {
  line.style.fontSize = "";
  const room = line.clientWidth;
  let size = parseFloat(getComputedStyle(line).fontSize),
    wide = line.scrollWidth;
  if (!room) return;
  while (wide > room && size > 1) {
    size = Math.min(size - 1, Math.floor((size * room) / wide));
    line.style.fontSize = `${size}px`;
    wide = line.scrollWidth;
  }
}

/** The title and the medals' names, each on its one line. */
const fitNames = (words: HTMLElement) =>
  words
    .querySelectorAll<HTMLElement>("h2, .rx-moments b")
    .forEach((name) => fitLine(name));

/** The rewards close up when one of them is wider than the room it gets. */
function fitRewards(words: HTMLElement) {
  const row = words.querySelector<HTMLElement>(".rx-rewards");
  if (!row) return;
  row.classList.remove("is-close");
  row.classList.toggle(
    "is-close",
    Array.from(row.children).some((el) => el.scrollWidth > el.clientWidth),
  );
}

/** The buttons end past their row, whose end is the safe area's. Read from the
 *  last one's own box: a scrollWidth is a whole number and counts the gold
 *  one's slant too, so an end 1.4 px over passed for the slant (1 Jan 2027). */
const pastItsRow = (foot: HTMLElement) =>
  !!foot.lastElementChild &&
  foot.lastElementChild.getBoundingClientRect().right >
    foot.getBoundingClientRect().right + 0.5;
/** Long words need the room: first the small buttons give up some of theirs,
 *  then the gold one is smaller; its icon goes last. */
const TIGHTER = ["is-tight", "is-tightest", "is-bare"];
export function fitFoot(foot: HTMLElement) {
  foot.classList.remove(...TIGHTER);
  for (const step of TIGHTER) {
    if (!pastItsRow(foot)) return;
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
 * Writes the words, and says what of them went to Details: first all are
 * smaller; then the note goes and they are large again; then smaller too;
 * then a story's goals are their stars alone; then its Keeper's note is a
 * name beside them; then what was won closes up; then "saved" is
 * only read aloud (what went wrong always shows). More than that (no stage today
 * gives it) scrolls.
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
      fitRewards(words);
    },
    smaller = () => {
      words.classList.add("is-tight");
      fitNames(words);
    },
    noteAway = () => {
      if (!view.note) return;
      words.classList.remove("is-tight");
      put({ ...moved, note: true });
    },
    steps = [
      smaller,
      noteAway,
      smaller,
      () => view.story && put({ ...moved, goals: true }),
      () => view.story?.firstClearOf && put({ ...moved, keeperNote: true }),
      () => words.classList.add("is-tightest"),
      () => words.classList.add("is-saved-quiet"),
      () => paid(words).classList.add("is-long"),
    ];
  words.classList.remove("is-tight", "is-tightest", "is-saved-quiet");
  put(moved);
  // The same words in another room are not written again.
  paid(words).classList.remove("is-long");
  for (const step of steps) {
    if (!tooMany(words)) break;
    step();
  }
  return moved;
}
