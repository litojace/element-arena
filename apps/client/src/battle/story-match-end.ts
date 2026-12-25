/** The end of a story stage, a match or a Keeper's raid, on the results screen. */
import type { Snapshot } from "../../../../packages/shared/src/index";
import type { Journey } from "../../../../packages/shared/src/journey";
import { setOverlayMarks } from "../overlay";
import { storyEnd } from "../results/end/story-end";
import { showResults } from "../results/screen/results-screen";
import { storyResultOf } from "../story/story-result-store";

export function renderStoryEnd(
  overlay: HTMLElement,
  s: Snapshot,
  myId: string,
  journey: Journey | undefined,
) {
  setOverlayMarks(overlay, { "is-results": true });
  showResults(
    overlay,
    storyEnd({ state: s, myId, result: storyResultOf(s), journey }),
    { key: `story:${s.code}:${s.story!.stageId}`, state: s, myId },
  );
}
