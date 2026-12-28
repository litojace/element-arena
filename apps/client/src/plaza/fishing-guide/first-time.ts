/**
 * Whether the fishing guide opens by itself: only the first time this
 * player fishes. That is when this device has never shown it and the
 * player's fish book is known to be empty, so a player who has fished on
 * another phone isn't taught again.
 */
import type { PlazaProgress } from "../../../../../packages/shared/src/plaza";

/** What says, on this device, that the guide has been shown. */
export const FISHING_GUIDE_KEY = "ea-fishing-guide";

/** Whether this device has shown it (yes where nothing can be kept: a guide
 * that can't be counted would open at every visit). */
function shownHere() {
  try {
    return localStorage.getItem(FISHING_GUIDE_KEY) === "1";
  } catch {
    return true;
  }
}

/** `progress`: null until the server has sent it, and then not the first
 * time as far as anyone knows. */
export function firstFishing(progress: PlazaProgress | null): boolean {
  const book = progress?.fishBook;
  return !!book && Object.keys(book).length === 0 && !shownHere();
}

/** It has been shown: it never opens by itself on this device again. */
export function rememberFishingGuide() {
  try {
    localStorage.setItem(FISHING_GUIDE_KEY, "1");
  } catch (error) {
    console.warn("the fishing guide couldn't be marked as shown", error);
  }
}
