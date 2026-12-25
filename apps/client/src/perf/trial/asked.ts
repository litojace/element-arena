/** The few likeliest parts, or every one. */
export type TrialRound = "few" | "all";

/**
 * `?perf=1&try=1`: a battle against bots that switches one part of its
 * drawing off at a time and says what each was worth (battle-trial.ts). For
 * finding out what a slow phone is slow at: only the phone can time its own
 * graphics chip. Never on without both words in the address. `try=1` tries
 * the few likeliest parts, each about three times a match; `try=all` every
 * one, about once.
 */
export function trialAsked(
  search = typeof location === "undefined" ? "" : location.search,
): TrialRound | undefined {
  const asked = new URLSearchParams(search);
  if (asked.get("perf") !== "1") return undefined;
  const round = asked.get("try");
  return round === "1" ? "few" : round === "all" ? "all" : undefined;
}
