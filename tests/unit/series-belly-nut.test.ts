import { describe, expect, it } from "vitest";
import { both, FRONT } from "../../scripts/series/engine/arm-poses";
import { holdsItsNut } from "../../scripts/series/engine/every-arm";

describe("Pyranda's everyday chestnut", () => {
  it("is before its belly while both paws are round it", () => {
    expect(holdsItsNut({})).toBe(true);
    expect(holdsItsNut({ arms: [] })).toBe(true);
  });
  // (It stuck to the belly while both paws held a box up.)
  it("is gone as soon as a paw does something else, or it hugs a bag", () => {
    expect(holdsItsNut({ arms: both(FRONT.out) })).toBe(false);
    expect(
      holdsItsNut({ holds: { what: "chestnuts", x: 0, y: 0, hugged: true } }),
    ).toBe(false);
  });
});
