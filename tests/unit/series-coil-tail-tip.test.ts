import { describe, expect, it } from "vitest";
import { alongSpine } from "../../apps/client/src/champion-redesign/kit";
import type { Spine } from "../../apps/client/src/champion-redesign/plush/materials";
import { lastRingAt } from "../../scripts/series/episodes/ep3/props/tail-winding";

/** At its owner's side, as in shots 14 and 17. */
const CURLED: Spine = [
  [0, 0, 8],
  [22, 2, 9],
  [34, -18, 9.8],
  [38, -42, 10],
  [52, -60, 10],
  [70, -52, 9.8],
  [72, -32, 9.6],
];
/** Its last two points close together, as in shot 55. */
const SHORT_LAST: Spine = [
  [0, 0, 8],
  [16, 14, 9.2],
  [38, 14, 9.8],
  [50, -4, 10],
  [66, -14, 9.6],
];
/** How long it is from its last ring's middle to its tip, in halves of the
 *  tail's width there. */
function bareEnd(spine: Spine): number {
  const places = alongSpine(spine, 101, [lastRingAt(spine), 1]);
  return (
    places
      .slice(1)
      .reduce(
        (sum, { x, y }, i) =>
          sum + Math.hypot(x - places[i].x, y - places[i].y),
        0,
      ) / places[100].half
  );
}

describe("the tip of Coilemur's tail in episode 3", () => {
  it("is bare fur past the last ring, however short its last stretch", () => {
    // A ring's own half is about 0.6 of these.
    for (const spine of [CURLED, SHORT_LAST])
      expect(bareEnd(spine)).toBeGreaterThan(1.8);
  });
});
