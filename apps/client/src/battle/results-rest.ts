import type { Snapshot } from "../../../../packages/shared/src/index";
import { onStateChange, state } from "../app/app-state";
import { onPageShow, onShown } from "../app/lifecycle";

/**
 * The court rests behind the results (docs/network-performance.md, "Heat").
 * The results are a sheet over the whole screen (match-sheet.css), read for
 * as long as the player likes, and the battle went on drawing behind it 60
 * times a second, unseen.
 *
 * Nothing the results show or play comes from the court's frames: their
 * animations are CSS, the sounds have their own clock, the room is the
 * server's. The court is kept, and wakes with the next phase. (Change
 * fighter is the rematch itself: that fighter loads in the next briefing.)
 */
/** From the match's end until the court rests (ms): past the results' own
 *  entrance, and a raid victory's look at the fallen boss (2.8 s, style.css). */
export const REST_AFTER_MS = 4000;

let resting = false;
let timer: ReturnType<typeof setTimeout> | undefined;

/** Is the court asleep behind the results? */
export const courtResting = () => resting;

/** The results' sheet is up, over the whole screen (overlay.ts). */
const sheetUp = () => document.body.dataset.battleOverlay === "sheet";
const ended = (s: Snapshot | undefined) => s?.phase === "finished";

/** Follow the match; `sync` puts the court's loop to sleep, or wakes it. */
export function bindResultsRest(sync: () => void) {
  /** Awake now, and asleep in a while if the results still cover it. */
  const watch = () => {
    resting = false;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!ended(state)) return;
      // (Someone watching sees the court on, under a small card.)
      if (!sheetUp()) return watch();
      resting = true;
      sync();
    }, REST_AFTER_MS);
  };
  let was = state;
  const stops = [
    onStateChange((next) => {
      const before = was;
      was = next;
      if (ended(next)) {
        if (!ended(before) || before?.code !== next?.code) watch();
        return;
      }
      clearTimeout(timer);
      if (!resting) return;
      resting = false;
      // Waking draws a frame at once: after everybody has this snapshot,
      // and before the browser paints.
      queueMicrotask(sync);
    }),
    // Back from the background the court wakes to mend its canvas
    // (renderer-lifecycle.ts): let it, then rest again.
    ...[onShown, onPageShow].map((on) =>
      on(() => {
        if (ended(state)) watch();
      }),
    ),
  ];
  return () => stops.forEach((stop) => stop());
}
