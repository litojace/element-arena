import { describe, expect, it } from "vitest";
import { fireJumps } from "../../scripts/series/continuity/fire-jumps";

const fire = (area: number, blue = 100, what: "fire" | "glow" = "fire") => [
  { whose: "a nut", what, area, color: [234, 167, blue] as const },
];
const framesOf = (...frames: ReturnType<typeof fire>[]) =>
  fireJumps(frames).map(({ frame }) => frame);

describe("a fire that is held, thrown or carried on", () => {
  // (Shot 35: the flame in the paw was handed to the fire of its flight.)
  it("is named where it is half as large for one picture", () => {
    expect(
      framesOf(fire(69202), fire(69838), fire(34589), fire(41586)),
    ).toEqual([2]);
  });
  it("is named where its color is another at once", () => {
    expect(framesOf(fire(70000, 100), fire(70000, 60))).toEqual([1]);
  });
  it("may grow fast while it is small, and burn unevenly", () => {
    expect(framesOf(fire(4000), fire(8000), fire(16000))).toEqual([]);
    expect(framesOf(fire(70000), fire(78000, 92), fire(69000))).toEqual([]);
  });
  it("may begin and end, and isn't its own glow", () => {
    expect(framesOf([], fire(70000), [])).toEqual([]);
    expect(framesOf(fire(70000), fire(120000, 100, "glow"))).toEqual([]);
  });
});
