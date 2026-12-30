import { describe, expect, it } from "vitest";
import { heelBegins } from "../../scripts/series/props/heel";

/** Of a thigh's line the top is so far over its hip, at least. */
const THIGH_TOP = -6;

describe("where the back of a leg is its heel, not its thigh", () => {
  it("is near the ankle of one that hangs", () => {
    expect(heelBegins({ x: 0, y: 20 })).toEqual([15, 19]);
  });
  it("is never over the hip of one that runs, its ankle beside that hip", () => {
    const [begins] = heelBegins({ x: -6, y: 5 });
    expect(begins).toBeGreaterThan(THIGH_TOP);
  });
  it("goes by the way out of a body that lies", () => {
    expect(heelBegins({ x: 20, y: 0 }, { x: 1, y: 0 })).toEqual([15, 19]);
  });
});
