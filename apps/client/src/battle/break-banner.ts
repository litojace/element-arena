/**
 * Where the round break's words sit on screen: the round line, the heading
 * ("YOUR TEAM TAKES THE ROUND") and what is under it ("Next round in…", or
 * the rites), as one box in CSS px from the arena's top-left. The camera
 * keeps your fighter clear of it (camera-subject.ts, breakSpots), and a name
 * plate that would touch it fades for the break.
 *
 * Read only while a break shows, at most every quarter second (its words
 * and rites come in with an animation, and the language changes its size),
 * never while a round is played: a battle frame reads no layout.
 */
export interface WordsBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
const EVERY_MS = 250;
let at = -Infinity;
let box: WordsBox | undefined;

export function breakWords(now: number, showing: boolean) {
  if (!showing) {
    at = -Infinity;
    box = undefined;
    return undefined;
  }
  if (now - at >= EVERY_MS) {
    at = now;
    box = measure();
  }
  return box;
}

function measure(): WordsBox | undefined {
  const card = document.querySelector<HTMLElement>(
    "#arena-overlay.is-break > .round-break",
  );
  const frame = document
    .getElementById("game")
    ?.parentElement?.getBoundingClientRect();
  if (!card || !frame) return undefined;
  let found: WordsBox | undefined;
  for (const part of Array.from(card.children)) {
    const r = part.getBoundingClientRect();
    if (r.height <= 0 || r.width <= 0) continue;
    found = {
      left: Math.min(found?.left ?? Infinity, r.left - frame.left),
      top: Math.min(found?.top ?? Infinity, r.top - frame.top),
      right: Math.max(found?.right ?? -Infinity, r.right - frame.left),
      bottom: Math.max(found?.bottom ?? -Infinity, r.bottom - frame.top),
    };
  }
  return found;
}

/** Does a box (CSS px, the arena's top-left) touch the break's words? */
export function touchesWords(
  words: WordsBox | undefined,
  b: { left: number; top: number; right: number; bottom: number },
) {
  return (
    !!words &&
    b.left < words.right &&
    words.left < b.right &&
    b.top < words.bottom &&
    words.top < b.bottom
  );
}
