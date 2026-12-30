import { describe, expect, it } from "vitest";
import { heelBegins } from "../../scripts/series/props/heel";

/** From an ankle down to its sole (props/foot.ts draws, so only in a browser). */
const SOLE = 11.5;

describe("where the back of a leg over its body has a line", () => {
  it("is only the sole of one that hangs", () => {
    const [none, all] = heelBegins({ x: 0, y: 20 });
    expect(none).toBeGreaterThan(20);
    expect(all).toBeLessThanOrEqual(20 + SOLE);
  });
  it("is under the ankle too in a run, that ankle beside its hip", () => {
    const [none] = heelBegins({ x: -6, y: 5 });
    expect(none).toBeGreaterThan(5);
  });
  it("goes by the way out of a body that lies", () => {
    expect(heelBegins({ x: 20, y: 0 }, { x: 1, y: 0 })).toEqual(
      heelBegins({ x: 0, y: 20 }),
    );
  });
});
