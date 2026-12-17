/**
 * Where the round break's words sit on screen: the round line, the heading
 * ("YOUR TEAM TAKES THE ROUND") and what is under it ("Next round in…", or
 * the rites), as one box in CSS px from the arena's top-left. The camera
 * keeps your fighter clear of it (camera-subject.ts, breakSpots), and a name
 * plate that would touch it fades for the break.
 *
 * Read only while a break shows, at most every quarter second once found
 * (its rites come in later, and the language changes its size), never
 * while a round is played: a battle frame reads no layout. Until the words
 * are laid out it looks again each frame: waiting a quarter second there
 * left the camera and the name plates unaware of the words for the
 * break's first frames, a plate touching the round line.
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
  if (!box || now - at >= EVERY_MS) {
    box = measure();
    if (box) at = now;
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

/** Room a name plate keeps from the break's words and the score in a break (CSS px). */
export const PLATE_CLEAR = 8;

/**
 * In a break, does a name plate fit where it would stand (CSS px, the
 * arena's top-left), PLATE_CLEAR from the break's words and under the
 * score? If not it hides, name and bar together, for the break (LEAD's
 * review, 16 Dec 2026: half-faded read as a smudge; the words name the
 * winner). Outside a break (no words), always.
 */
export function plateFitsBreak(
  words: WordsBox | undefined,
  hudBottom: number,
  b: { left: number; top: number; right: number; bottom: number },
) {
  if (!words) return true;
  const c = PLATE_CLEAR;
  const onWords =
    b.left < words.right + c &&
    words.left - c < b.right &&
    b.top < words.bottom + c &&
    words.top - c < b.bottom;
  return !onWords && b.top >= hudBottom + c;
}
