import { expect, test } from "vitest";
import { ELEVATOR } from "../../scripts/series/episodes/ep3/roof-map";
import { CAB_SUNK } from "../../scripts/series/episodes/ep3/shots/cab-sinks";

/** The last shot once had the cab back up where an earlier one had left it. */
test("the glass cab only ever goes down, from shot to shot", () => {
  const heights = Object.values(CAB_SUNK).flatMap(({ from, to }) => [from, to]);
  expect(heights).toEqual([...heights].sort((a, b) => a - b));
});
/** Shots 60 and 62 once had the three in it laugh at us, a few steps from who
 *  hides behind the pipe. */
test("it is below the roof when somebody comes out from under the tank", () => {
  expect(CAB_SUNK.farOff.from).toBeGreaterThan(ELEVATOR.tall);
});
