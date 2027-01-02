// Shots 7 and 11: Pyranda's paws lay on its feet, and were gone behind its coat
// from one picture to the next.
import { expect, test } from "vitest";
import { both, FRONT } from "../../scripts/series/engine/arm-poses";
import type { ArmPose } from "../../scripts/series/engine/arms";
import { between, liesBefore } from "../../scripts/series/engine/skeleton";
import { offTheLap } from "../../scripts/series/episodes/ep3/cast/off-the-lap";

const folded = ({ bones }: ArmPose) => !!bones && liesBefore(bones);
const STEPS = Array.from({ length: 21 }, (_, i) => i / 20);

test("arms on their way off the lap are before the coat all the way", () => {
  const arms = STEPS.flatMap((k) =>
    offTheLap(both(between(FRONT.lap, FRONT.startled, k))),
  );
  expect(arms.some(folded)).toBe(true);
  expect(arms.filter((it) => !folded(it) && it.layer !== "over")).toEqual([]);
});
test("arms that lie folded in are left as they are", () => {
  const lap = both(FRONT.lap);
  expect(offTheLap(lap)).toEqual(lap);
});
