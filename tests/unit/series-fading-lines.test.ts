import { describe, expect, it } from "vitest";
import { drawFadingIn } from "../../scripts/series/props/polyline";

/** Coilemur was missing from the table of how long a torso's line fades in
 *  (engine/front-arms.ts): its line then ended blunt, and nothing said so. */
describe("a line that fades in", () => {
  it("says so when it is not told over how much", () => {
    const line = [
      { x: 0, y: 0 },
      { x: 0, y: 9 },
    ];
    expect(() =>
      drawFadingIn({} as CanvasRenderingContext2D, line, NaN, {
        ink: "#000000",
        wide: 1,
      }),
    ).toThrow(/NaN/);
  });
});
