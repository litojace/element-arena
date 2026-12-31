import { describe, expect, it } from "vitest";
import {
  beginPicture,
  drawOnWetFloor,
  markStanding,
} from "../../scripts/series/engine/wet-floor";

const newSheet = () => ({ canvas: {} as HTMLCanvasElement });

describe("what rain leaves on a floor", () => {
  it("is drawn while nobody stands on it yet", () => {
    const c = newSheet(),
      drawn: string[] = [];
    beginPicture(c);
    drawOnWetFloor(c, "a ring", () => drawn.push("a ring"));
    expect(drawn).toEqual(["a ring"]);
  });
  it("never lies over what stands there, and says over whom it would", () => {
    const c = newSheet(),
      drawn: string[] = [];
    beginPicture(c);
    markStanding(c, "the box");
    markStanding(c, "voltkit");
    expect(() =>
      drawOnWetFloor(c, "a ring", () => drawn.push("a ring")),
    ).toThrow("a ring would lie over the box");
    expect(drawn).toEqual([]);
  });
  it("starts each picture anew, and minds its own sheet only", () => {
    const [c, other] = [newSheet(), newSheet()];
    markStanding(c, "the box");
    expect(() => drawOnWetFloor(other, "a ring", () => {})).not.toThrow();
    beginPicture(c);
    expect(() => drawOnWetFloor(c, "a ring", () => {})).not.toThrow();
  });
});
