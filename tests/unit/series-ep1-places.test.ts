import { describe, expect, it } from "vitest";
import { placeOf } from "../../scripts/series/episodes/ep1/cuts/places";
import { ROAD } from "../../scripts/series/episodes/ep1/on-the-road";

describe("where a scene of episode 1 is", () => {
  it("goes on to another stretch of road inside one scene", () => {
    const at = (seconds: number) => placeOf("ep1-on-the-road", seconds);
    expect(at(ROAD.backwards - 0.1)).toBe(placeOf("ep1-sloth-time", 0));
    expect(at(ROAD.backwards)).not.toBe(at(ROAD.backwards - 0.1));
  });
  it("is a place of its own, if nobody says", () => {
    expect(placeOf("ep1-time-card", 0)).toBe("ep1-time-card");
  });
});
