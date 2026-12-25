/**
 * `?perf=1&try=1`: a battle against bots that switches one part of its
 * drawing off at a time and says what each was worth (battle-trial.ts). For
 * finding out what a slow phone is slow at: only the phone can time its own
 * graphics chip. Never on without both words in the address.
 */
export function trialAsked(
  search = typeof location === "undefined" ? "" : location.search,
) {
  const asked = new URLSearchParams(search);
  return asked.get("perf") === "1" && asked.get("try") === "1";
}
