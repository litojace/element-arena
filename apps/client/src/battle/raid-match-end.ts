/** The end of a raid or a Spire climb, on the results screen every match has. */
import type { Snapshot } from "../../../../packages/shared/src/index";
import type { Journey } from "../../../../packages/shared/src/journey";
import { setOverlayMarks } from "../overlay";
import { raidEnd } from "../results/end/raid-end";
import { spireEnd } from "../results/end/spire-end";
import { weeklyEnd } from "../results/end/weekly-end";
import { challengeOf } from "../spire/weekly/challenge";
import { showResults } from "../results/screen/results-screen";
import { resultSerial } from "./battle-state";

export function renderRaidEnd(
  overlay: HTMLElement,
  s: Snapshot,
  myId: string,
  journey: Journey | undefined,
  /** Your highest Spire floor, where the account knows it. */
  spireFloor?: number,
) {
  setOverlayMarks(overlay, {
    "is-results": true,
    // A clear: the results wait for the boss's collapse (style.css). The
    // mark stays while they show, so the wait never starts again.
    "raid-victory-reveal": s.raid?.result === "victory",
  });
  const view = challengeOf(s.raid?.spire)
    ? weeklyEnd({ state: s, myId })
    : s.raid?.spire
      ? spireEnd({ state: s, myId, highest: spireFloor })
      : raidEnd({ state: s, myId, journey });
  showResults(overlay, view, {
    key: `${s.code}:${resultSerial}`,
    state: s,
    myId,
  });
}
