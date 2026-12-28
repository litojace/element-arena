import { describe, expect, it } from "vitest";
import { everyArm } from "../../scripts/series/engine/every-arm";
import type { FigurePose } from "../../scripts/series/engine/figures";
import type { Placed } from "../../scripts/series/engine/stage";

const POSE: FigurePose = {
  facing: "down",
  mood: "normal",
  mouth: "own",
  act: () => undefined,
};
const pushes = (layer?: "behind"): Placed => ({
  id: "pyranda",
  x: 0,
  y: 0,
  tall: 100,
  arms: [
    {
      arm: "armL",
      bones: { upper: 74, fore: 82 },
      from: { x: 0, y: 0 },
      layer,
    },
  ],
});

describe("every arm of a figure", () => {
  it("has both on their bones, whatever its scene leaves alone", () => {
    const arms = everyArm({ ...pushes("behind") }, POSE);
    expect(arms.map(({ arm }) => arm).sort()).toEqual(["armL", "armR"]);
    expect(arms.every(({ bones }) => bones)).toBe(true);
  });

  it("refuses one with a shoulder of its own that no layer would draw", () => {
    expect(() => everyArm(pushes(), POSE)).toThrow(/pyranda's armL.*layer/);
  });
});
