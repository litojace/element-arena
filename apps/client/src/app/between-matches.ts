import type { Phase } from "@arena/shared";
import { onStateChange, state } from "./app-state";

/** No match is on: outside a room, in its lobby, or at its results. */
const FREE_PHASES: ReadonlySet<Phase | undefined> = new Set([
  undefined,
  "lobby",
  "finished",
]);

/**
 * Resolves as soon as no match is on, at once outside one. For work that
 * loads something in the background: nothing may load in a match but what
 * its loading screen waits for (docs/match-preload.md), its breaks between
 * fights included, since the next fight starts while a file is on its way.
 */
export function betweenMatches(): Promise<void> {
  if (FREE_PHASES.has(state?.phase)) return Promise.resolve();
  return new Promise((done) => {
    const stop = onStateChange((next) => {
      if (!FREE_PHASES.has(next?.phase)) return;
      stop();
      done();
    });
  });
}
