/**
 * Speech bubbles hug their words (owner, 19 Dec: a short line in a bubble
 * the width of the panel left two thirds of it empty). Each bubble is as
 * wide as its words, up to about two thirds of its panel, inside the area
 * its data gives it (`.sc-bubble-slot`, comic-panel.ts). Its body sits as
 * close to its speaker as that area allows, and its tail points at the
 * speaker (`data-to`, the speaker's x in percent of the panel), always
 * within the body, slanting when the speaker is past the body's end.
 *
 * Measured once the comic is on the page, again when the fonts are in and
 * whenever its size changes (a comic, not a fight: reading layout here is
 * fine). Styles: themes/poster/story.css.
 */

/** A bubble never grows past this share of its panel's width. */
export const BUBBLE_MAX_SHARE = 0.68;
/** Nor shrinks its widest allowed line under this, in px. */
const BUBBLE_MAX_FLOOR = 200;
/** The tail's centre stays this far inside the bubble's ends, in px. */
const TAIL_ROOM = 18;
/** How far below the bubble its speaker is, for the tail's slant, in px. */
const SPEAKER_DROP = 48;
/** The slant's limit, degrees. */
const MAX_SLANT = 38;

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

/** Fit one bubble to its words, near its speaker. */
export function fitBubble(bubble: HTMLElement) {
  const slot = bubble.parentElement;
  const panel = bubble.closest<HTMLElement>(".sc-panel");
  if (!slot || !panel) return;
  const panelWidth = panel.clientWidth;
  const slotWidth = slot.clientWidth;
  if (!panelWidth || !slotWidth) return;
  const tag = bubble.querySelector<HTMLElement>(".sc-who");
  bubble.style.left = "0px";
  bubble.style.maxWidth = `${Math.min(slotWidth, Math.max(panelWidth * BUBBLE_MAX_SHARE, BUBBLE_MAX_FLOOR))}px`;
  bubble.style.minWidth = `${Math.min(slotWidth, (tag?.offsetWidth ?? 0) + 2 * TAIL_ROOM)}px`;
  bubble.style.width = "";
  const width = hugLines(bubble);
  const to = Number(bubble.dataset.to);
  const point = (to / 100) * panelWidth - slot.offsetLeft;
  const left = clamp(point - width / 2, 0, slotWidth - width);
  const tail = clamp(point - left, TAIL_ROOM, width - TAIL_ROOM);
  const slant = clamp(
    (Math.atan2(point - left - tail, SPEAKER_DROP) * 180) / Math.PI,
    -MAX_SLANT,
    MAX_SLANT,
  );
  bubble.style.left = `${left}px`;
  bubble.style.setProperty("--tail", `${tail}px`);
  bubble.style.setProperty("--tail-slant", `${-slant}deg`);
}

/**
 * Narrow a wrapped bubble to its widest line (a box that wraps stays as
 * wide as it may, leaving room at the end of every line). Returns its
 * width, in px.
 */
function hugLines(bubble: HTMLElement) {
  const words = bubble.querySelector<HTMLElement>(".sc-words");
  if (!words) return bubble.offsetWidth;
  const range = document.createRange();
  range.selectNodeContents(words);
  const rects = Array.from(range.getClientRects());
  if (!rects.length) return bubble.offsetWidth;
  // The pop-in may be scaling it: measure in its own units.
  const scale = bubble.getBoundingClientRect().width / bubble.offsetWidth || 1;
  const line =
    (Math.max(...rects.map((r) => r.right)) -
      Math.min(...rects.map((r) => r.left))) /
    scale;
  const chrome = bubble.offsetWidth - words.clientWidth;
  const hug = Math.ceil(line + chrome + 1);
  if (hug < bubble.offsetWidth) bubble.style.width = `${hug}px`;
  return bubble.offsetWidth;
}

/** Fit every bubble under `root`. */
export function fitBubbles(root: ParentNode) {
  root.querySelectorAll<HTMLElement>(".sc-bubble").forEach(fitBubble);
}

/**
 * Keep the comic's bubbles fitted while it is open: now, once the fonts
 * are in, and on every resize. Returns the stop.
 */
export function keepBubblesFitted(layer: HTMLElement): () => void {
  fitBubbles(layer);
  let open = true;
  void document.fonts?.ready.then(() => open && fitBubbles(layer));
  const watch =
    typeof ResizeObserver === "undefined"
      ? undefined
      : new ResizeObserver(() => fitBubbles(layer));
  watch?.observe(layer);
  return () => {
    open = false;
    watch?.disconnect();
  };
}
