/**
 * The middle of a whole-screen sheet (the results of PvP, a raid or the
 * Spire, and a briefing: match-sheet.css) scrolls by itself when it is
 * taller than the screen, as it is on a phone. Its edges fade where more is
 * hidden past them (ui/scroll-edges.ts): a line cut in half by the foot or
 * the title read as broken, not as more to scroll to (audit A06–A08, 27 Nov
 * 2026).
 *
 * Only the sheet that is up is watched. The overlay writes new markup for
 * each change (overlay.ts), so a new middle replaces the watched one.
 */
import { watchScrollEdges } from "./ui/scroll-edges";

const MIDDLE =
  ".bf-guide > .rc-body, .overlay-card > .panel-scroll, .rx-sheet-body, .rx:not(.has-details) .rx-paid.is-long";
const SHEETS = ["is-sheet", "is-results"];

let watched: HTMLElement | null = null;
let stop: (() => void) | undefined;

/** Watch the middle of the sheet `overlay` shows now (none: stop). */
export function watchSheetScroll(overlay: HTMLElement) {
  const middle = SHEETS.some((mark) => overlay.classList.contains(mark))
    ? overlay.querySelector<HTMLElement>(MIDDLE)
    : null;
  if (middle === watched) return;
  stop?.();
  watched = middle;
  stop = middle ? watchScrollEdges(middle) : undefined;
}
