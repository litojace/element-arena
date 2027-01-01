import { describe, expect, it } from "vitest";
import { DOOR_SIZE, fromRoad } from "../../scripts/series/props/door-art";

const middle = DOOR_SIZE.wide / 2;

// From inside the hinges are on the left, so from the road they are on the
// right. The plate used to be on their side, with no knob on it.
describe("the front door from the road", () => {
  it("has its straps on the right, where its hinges are", () => {
    const tips = [...fromRoad.matchAll(/d="M(\d+) \d+l-9 /g)].map((m) => +m[1]);
    expect(tips).toHaveLength(2);
    for (const tip of tips) expect(tip).toBeGreaterThan(middle);
  });
  it("has one plate, with a grip on it, on the other side", () => {
    const plates = [
      ...fromRoad.matchAll(/<rect x="([\d.]+)"[^>]*fill="#8a6a35"/g),
    ].map((m) => +m[1]);
    expect(plates).toHaveLength(1);
    expect(plates[0]).toBeLessThan(middle);
    const grips = [...fromRoad.matchAll(/translate\(([\d.]+) [\d.]+\)/g)].map(
      (m) => +m[1],
    );
    expect(grips).toHaveLength(1);
    expect(Math.abs(grips[0] - (plates[0] + 13))).toBeLessThan(6);
  });
});
