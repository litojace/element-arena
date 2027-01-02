import type { Phase } from "@arena/shared";
import { onResultsEntered, resultsEntered } from "../results/screen/entrance";
import { onStateChange, state } from "./app-state";

/** No match is on: outside a room, or in its lobby. */
const FREE_PHASES: ReadonlySet<Phase | undefined> = new Set([
  undefined,
  "lobby",
]);
/** At a match's end, once its results have come in: a download as the stars,
 *  the bars and the winner do makes them stutter. */
const isFree = () =>
  state?.phase === "finished"
    ? resultsEntered()
    : FREE_PHASES.has(state?.phase);

/**
 * Resolves as soon as no match is on, at once outside one. For work that
 * loads something in the background: nothing may load in a match but what
 * its loading screen waits for (docs/match-preload.md), its breaks between
 * fights included, since the next fight starts while a file is on its way.
 */
export function betweenMatches(): Promise<void> {
  if (isFree()) return Promise.resolve();
  return new Promise((done) => {
    const check = () => {
      if (!isFree()) return;
      for (const stop of stops) stop();
      done();
    };
    const stops = [onStateChange(check), onResultsEntered(check)];
  });
}
