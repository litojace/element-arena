// What publish.mjs may still post late, and what it says of an item that is
// past that (docs/instagram.md, "Running the account").
const HOUR = 3600_000;
const LATE = {
  feed: 48 * HOUR,
  carousel: 48 * HOUR,
  reel: 48 * HOUR,
  story: 20 * HOUR,
};
const REPOST_LATE = 7 * 24 * HOUR;
/** Instagram takes a story down after a day, and the API lists live ones only. */
const STORY_LIVES = 24 * HOUR;
/** A missed item is told for a week, so the owner hears of it, then dropped. */
const TOLD_FOR = 7 * 24 * HOUR;

/** Whether an item due at `at` is too late to post at `now`. */
export const tooLate = (item, at, now) =>
  now - at > (item.repostOf ? REPOST_LATE : LATE[item.kind]);

/**
 * What to report of an item that is too late and not seen on the account:
 * "missed", or "unknown" for a story whose day is over (it may have been
 * posted and gone since), or null once a week has passed.
 */
export function lateVerdict(item, at, now) {
  if (now - at >= TOLD_FOR) return null;
  return item.kind === "story" && now - at >= STORY_LIVES
    ? "unknown"
    : "missed";
}
