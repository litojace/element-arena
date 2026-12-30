/** Who may drift, and where (scripts/series/episodes/ep1/drifts-meant.ts). */
import { expect, test } from "vitest";
import { driftMeant } from "../../scripts/series/episodes/ep1/drifts-meant";

const turning = { from: 101, to: 101.17 };
test("a drift is meant for one of them, there, and no further than seen", () => {
  expect(driftMeant("voltkit", turning, 0.12)).toBeTruthy();
  expect(driftMeant("voltkit", turning, 0.3)).toBeUndefined();
  expect(driftMeant("pyranda", turning, 0.12)).toBeUndefined();
  expect(driftMeant("voltkit", { from: 101, to: 103 }, 0.12)).toBeUndefined();
});
