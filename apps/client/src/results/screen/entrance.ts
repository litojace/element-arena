/**
 * Whether the results have come in: their words, stars, bars and chests, and
 * the winner's celebration on the stage, with nothing of the match still being
 * saved (its stars and coins come in when that answers). The same for every
 * kind of match, since all of them show this one screen.
 *
 * Work in the background waits for it (app/between-matches.ts). It asks the
 * animations themselves, not a clock: they start late where drawing is slow.
 */
import { onStateChange } from "../../app/app-state";

let entered = false;
/** The entrance being watched: a newer one, or the next match, ends it. */
let watched = 0;
const listeners = new Set<() => void>();

/** The match's results have all come in, as far as is known now. */
export const resultsEntered = () => entered;
/** Calls `listener` each time they have. Returns its removal. */
export const onResultsEntered = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

const sleep = (ms: number) => new Promise<void>((run) => setTimeout(run, ms));
/** What under `root` is still moving and will end (not an idle loop). */
const comingIn = (root: Element) =>
  root
    .getAnimations({ subtree: true })
    .filter(
      (a) =>
        a.playState !== "finished" &&
        Number.isFinite(Number(a.effect?.getComputedTiming().endTime)),
    );

/** Resolves once nothing under `root` is coming in and the stage is at rest. */
async function atRest(root: Element, stageRestsAt: number) {
  for (;;) {
    const moving = comingIn(root),
      left = stageRestsAt - performance.now();
    if (!moving.length && left <= 0) return;
    // (One taken off the page rejects: it is over too.)
    await Promise.allSettled([
      ...moving.map((a) => a.finished),
      ...(left > 0 ? [sleep(left)] : []),
    ]);
  }
}

export interface Entrance {
  /** The match is still being saved: more will come in when it is. */
  saving: boolean;
  /** When the stage's celebration is over (performance.now). */
  stageRestsAt: number;
}
/** The results in `root` were written, or written again: they come in now. */
export function resultsComeIn(
  root: Element,
  { saving, stageRestsAt }: Entrance,
) {
  entered = false;
  const mine = ++watched;
  if (saving) return;
  void atRest(root, stageRestsAt).then(() => {
    if (mine !== watched) return;
    entered = true;
    for (const listener of [...listeners]) listener();
  });
}

// The next match's own results have yet to come in.
onStateChange((s) => {
  if (s?.phase === "finished") return;
  entered = false;
  watched++;
});
