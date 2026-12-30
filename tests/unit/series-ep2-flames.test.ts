import { describe, expect, it } from "vitest";
import { inPartsAlone } from "../../scripts/series/episodes/ep2/cast/flames";
import { onlyItsArms } from "../../scripts/series/episodes/ep2/cast/push-poses";

describe("the flames of episode 2's champions", () => {
  it("burn on nobody of whom only the arms are in the picture", () => {
    // (Shot 1 stopped drawing: "cindrake: no tail to put a flame on".)
    expect(inPartsAlone(onlyItsArms(3))).toBe(true);
  });
  it("burn on one drawn whole, and on a part that has its tail", () => {
    expect(inPartsAlone({})).toBe(false);
    expect(inPartsAlone({ only: ["tail"], tail: { bends: [] } })).toBe(false);
  });
});
