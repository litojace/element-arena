import { describe, expect, it } from "vitest";
import { headingShift } from "../../apps/client/src/screens/whole-heading";

// After a pick, the Wardrobe's list stopped with its heading half under the
// tabs (LEAD's pictures of 25 Dec): it moves until the heading is whole.
const list = { top: 100, bottom: 300 };
const shift = (heading: number, tile: number) =>
  headingShift(
    list,
    { top: heading, bottom: heading + 20 },
    { top: tile - 120, bottom: tile },
  );

describe("the heading over a picked tile", () => {
  it("comes back whole, with air above it", () => {
    expect(shift(90, 260)).toBe(-18);
    expect(shift(70, 230)).toBe(-38);
  });
  it("stays where it is once it is whole", () => {
    expect(shift(108, 280)).toBe(0);
    expect(shift(190, 340)).toBe(0);
  });
  it("never pushes the picked tile past the list's bottom edge", () => {
    expect(shift(90, 290)).toBe(0);
    expect(shift(-60, 270)).toBe(0);
  });
});
