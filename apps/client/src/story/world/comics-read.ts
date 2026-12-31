/**
 * Which story comics this device has read (or skipped): one it hasn't opens
 * by itself when the trail leads to it (world-map.ts), and Continue goes on
 * to the stage after one read. Only a convenience, kept as the trail's last
 * look is (trail/trail-seen.ts): when storage is empty a comic is offered
 * again until a stage past it is won. When storage is blocked it is kept
 * until the game closes, so the same comic never opens itself twice.
 */
const KEY = "ea-story-comics-read";
/** Read while storage was blocked. */
const unsaved = new Set<string>();

export function comicsRead(): ReadonlySet<string> {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return new Set([
      ...(Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : []),
      ...unsaved,
    ]);
  } catch {
    return new Set(unsaved);
  }
}

export function markComicRead(id: string) {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify([...new Set([...comicsRead(), id])]),
    );
  } catch {
    unsaved.add(id);
  }
}
