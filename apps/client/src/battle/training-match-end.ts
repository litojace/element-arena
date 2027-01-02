/** The end of the training match, on the results screen. */
import type { Snapshot } from "../../../../packages/shared/src/index";
import { setOverlayMarks } from "../overlay";
import { trainingEnd } from "../results/end/training-end";
import { showResults } from "../results/screen/results-screen";

export function renderTrainingEnd(
  overlay: HTMLElement,
  s: Snapshot,
  myId: string,
) {
  setOverlayMarks(overlay, { "is-results": true });
  showResults(overlay, trainingEnd(s, myId), {
    key: `training:${s.code}`,
    state: s,
    myId,
  });
}
