import { describe, expect, it } from "vitest";
import { asideShift } from "../../apps/client/src/story/comic/panel-nodes";

/** Three rings of light for three pairs all landed on one spot: a prop's
 *  `aside` was dropped, a figure's was not. */
describe("a picture moved aside of its spot (PanelSpot.aside)", () => {
  const spot = { x: 50, bottom: 10, height: 20 };
  it("goes by shares of its own height, whatever its shape", () => {
    const wide = { width: 400, height: 100 };
    // One height of a picture four times as wide: a quarter of its width.
    expect(asideShift({ ...spot, aside: 1 }, wide)).toBe(25);
    expect(asideShift({ ...spot, aside: -2 }, wide)).toBe(-50);
  });
  it("stays put without one", () => {
    expect(asideShift(spot, { width: 80, height: 120 })).toBe(0);
  });
});
