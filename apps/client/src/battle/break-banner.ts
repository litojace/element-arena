/**
 * Where the round break's words end on screen: the round line, the heading
 * ("YOUR TEAM TAKES THE ROUND") and what is under it ("Next round in…", or
 * the rites), in CSS px below the arena's top. The camera keeps your
 * fighter and their name plate under it (camera-subject.ts, afterPlayLift).
 *
 * Read only while a break shows, at most every quarter second (its words
 * and rites come in with an animation, and the language changes its size),
 * never while a round is played: a battle frame reads no layout.
 */
const EVERY_MS = 250;
let at = -Infinity;
let bottom: number | undefined;

export function breakBannerBottom(now: number, showing: boolean) {
  if (!showing) {
    at = -Infinity;
    bottom = undefined;
    return undefined;
  }
  if (now - at >= EVERY_MS) {
    at = now;
    bottom = measure();
  }
  return bottom;
}

function measure() {
  const card = document.querySelector<HTMLElement>(
    "#arena-overlay.is-break > .round-break",
  );
  const frame = document
    .getElementById("game")
    ?.parentElement?.getBoundingClientRect();
  if (!card || !frame) return undefined;
  let lowest = -Infinity;
  for (const part of Array.from(card.children)) {
    const r = part.getBoundingClientRect();
    if (r.height > 0) lowest = Math.max(lowest, r.bottom);
  }
  return Number.isFinite(lowest) ? lowest - frame.top : undefined;
}
