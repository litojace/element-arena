/**
 * Which story comics this device has read (or skipped), so Continue goes on
 * to the stage after one, not back to it. Only a convenience, kept as the
 * trail's last look is (trail/trail-seen.ts): when storage is blocked or
 * empty, Continue offers a comic again until a stage past it is won.
 */
const KEY = "ea-story-comics-read";

export function comicsRead(): ReadonlySet<string> {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return new Set(
      Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : [],
    );
  } catch {
    return new Set();
  }
}

export function markComicRead(id: string) {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify([...new Set([...comicsRead(), id])]),
    );
  } catch {
    // Storage blocked: Continue may offer it once more.
  }
}
