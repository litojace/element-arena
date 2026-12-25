import { onHidden } from "../app/lifecycle";
import type { ShopPreviewHandle } from "../shop-preview";

/**
 * The last closed Shop, for the next open: its live fighter, asleep, and
 * the screen itself, built (ui/hub-panel.ts park). Booting the fighter (a
 * renderer, its textures decoded again) on every open was 26 canvases and a
 * third of a second on a 4× slowed CPU (Nov 2026); building the screen's
 * 1,500 elements again and taking the fighter back into it was most of
 * what was left: 530-580 ms frames at 4× here, 0-300 ms kept (issue #244).
 * The next Shop takes them over: the screen is patched to its own markup
 * while still hidden, and the fighter stays on its stage unless that
 * changed. Dropped
 * after PARKED_MS, when a battle starts, or when the app goes to the
 * background, so it never holds memory for long.
 */
interface Parked {
  preview?: ShopPreviewHandle;
  /** The parked screen's host, its markup and the stage holding the canvas. */
  wrap?: HTMLElement;
  template?: HTMLElement;
  previewHost?: Element | null;
  timer: number;
  watch: MutationObserver;
}
let parked: Parked | undefined;
const PARKED_MS = 60_000;
/** Drop what a parked Shop holds (its renderer, its screen). */
const drop = (p: Omit<Parked, "timer" | "watch"> | undefined) => {
  p?.preview?.();
  p?.wrap?.remove();
};
/** Keep a closed Shop, its fighter asleep, for the next one. */
export function park(keep: Omit<Parked, "timer" | "watch">) {
  drop(unpark());
  keep.preview?.suspend(true);
  const watch = new MutationObserver(() => {
    if (document.body.classList.contains("battle-active")) drop(unpark());
  });
  watch.observe(document.body, {
    attributes: true,
    attributeFilter: ["class"],
  });
  parked = {
    ...keep,
    timer: window.setTimeout(() => drop(unpark()), PARKED_MS),
    watch,
  };
}
/** Take what the last Shop left (its fighter still asleep), if anything. */
export function unpark(): Omit<Parked, "timer" | "watch"> | undefined {
  if (!parked) return undefined;
  clearTimeout(parked.timer);
  parked.watch.disconnect();
  const { timer: _timer, watch: _watch, ...kept } = parked;
  parked = undefined;
  return kept;
}
if (typeof document !== "undefined") onHidden(() => drop(unpark()));

/** Is a whole screen parked, not only its fighter? */
export const screenParked = () => !!parked?.wrap;
