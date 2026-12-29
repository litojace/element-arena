import { expect, test } from "vitest";
import { CAB_SUNK } from "../../scripts/series/episodes/ep3/shots/cab-sinks";

/** Shot 62 once had the cab back up where shot 60 left it, after 61 sank it. */
test("the glass cab only ever goes down, from shot to shot", () => {
  const heights = Object.values(CAB_SUNK).flatMap(({ from, to }) => [from, to]);
  expect(heights).toEqual([...heights].sort((a, b) => a - b));
});
