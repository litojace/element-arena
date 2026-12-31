/** The tail of one who sits facing us lies on the ground behind it: no foot of
 *  its own is on it (the owner, 31 Dec: it looked stepped on). */
import { expect, test } from "vitest";
import { GROUND_BEHIND_SEAT } from "../../scripts/series/engine/legs";
import { BODY_ART_IN_RIG } from "../../scripts/series/engine/studio";
import { sunkOn } from "../../scripts/series/props/laid-tail";

const UNDER = 12,
  /** How far out its near foot goes, in art units from the tail's root. */
  FOOT_ENDS = 28,
  /** Where that foot's sole is, on the same scale. */
  SOLE = UNDER + GROUND_BEHIND_SEAT / BODY_ART_IN_RIG;

test("a sunken tail comes out behind the foot, not under it", () => {
  const lower = sunkOn({ under: UNDER }, 8).map(({ x, y, half }) => ({
    x,
    low: y + half,
  }));
  const byTheFoot = lower.filter(({ x }) => x < FOOT_ENDS);
  expect(byTheFoot.length).toBeGreaterThan(5);
  for (const { low } of byTheFoot) expect(low).toBeLessThanOrEqual(UNDER);
  // (Its tip comes toward us, and still not as far as that foot.)
  for (const { low } of lower) expect(low).toBeLessThan(SOLE - 1);
});
