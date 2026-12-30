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
const PUSHES: Placed = {
  id: "pyranda",
  x: 0,
  y: 0,
  tall: 100,
  arms: [
    {
      arm: "armL",
      bones: { upper: 74, fore: 82 },
      layer: "behind",
    },
  ],
};

describe("every arm of a figure", () => {
  it("has both on their bones, whatever its scene leaves alone", () => {
    const arms = everyArm(PUSHES, { ...POSE, empty: true });
    expect(arms.map(({ arm }) => arm).sort()).toEqual(["armL", "armR"]);
    expect(arms.every(({ bones }) => bones)).toBe(true);
  });
  it("leaves no chestnut on a belly that a paw has left", () => {
    expect(() => everyArm(PUSHES, POSE)).toThrow(/chestnut.*armL elsewhere/);
    expect(() => everyArm({ ...PUSHES, arms: undefined }, POSE)).not.toThrow();
  });
});
