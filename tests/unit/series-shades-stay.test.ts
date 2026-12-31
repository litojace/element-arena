import { describe, expect, it } from "vitest";
import { shadesAlone } from "../../scripts/series/engine/laid-shades";

const shade = { x: 400, y: 1300, wide: 120, dark: 0.5 };

describe("the soft shades on the ground from one picture to the next", () => {
  it("finds one that is there in one picture and gone in the next", () => {
    expect(shadesAlone([shade], [])).toEqual([{ shade, by: 0.5 }]);
  });
  it("lets one move with whoever it is under, and pale a little", () => {
    expect(shadesAlone([shade], [{ ...shade, x: 430, dark: 0.45 }])).toEqual(
      [],
    );
  });
  it("leaves alone what is past the picture's edge", () => {
    expect(shadesAlone([{ ...shade, x: -200 }], [])).toEqual([]);
  });
});
