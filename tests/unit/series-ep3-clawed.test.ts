import { describe, expect, it, vi } from "vitest";
import { posesOf, strides } from "../../scripts/series/engine/arm-poses";
import {
  armsClear,
  stridesClear,
} from "../../scripts/series/episodes/ep3/cast/clawed";

vi.mock("phaser", () => ({ default: {} }));

type Bones = { upper: number; fore: number };
/** How far down from the shoulder a paw is, for an arm whose two bones are as
 *  long as each other: 2 hangs straight down. */
const down = ({ upper, fore }: Bones) =>
  [upper, upper + fore].reduce(
    (sum, turn) => sum + Math.cos((turn * Math.PI) / 180),
    0,
  );
const lowest = (arms: ReturnType<typeof strides>) =>
  Math.max(...arms.map(({ bones }) => down(bones!)));

describe("episode 3: Mossloth's claws stay off the floor", () => {
  it("runs with its paws higher than the engine has them", () => {
    const SWINGS = Array.from({ length: 41 }, (_, i) => i / 20 - 1),
      worst = (way: typeof strides) =>
        Math.max(...SWINGS.map((swing) => lowest(way("mossloth", swing))));
    expect(worst(stridesClear)).toBeLessThan(worst(strides) - 0.03);
  });
  it("keeps its far paw above its shoulder, clear of the foot below it", () => {
    for (let swing = -1; swing <= 1; swing += 0.05)
      expect(down(stridesClear("mossloth", swing)[0].bones!)).toBeLessThan(0);
  });
  it("stands and sits to us with its elbows out", () => {
    const { hangs, lap } = posesOf("mossloth").front;
    for (const [sits, engine] of [
      [0, hangs],
      [1, lap],
    ] as const) {
      const arms = armsClear({ id: "mossloth", facing: "down", sits });
      expect(down(arms![0].bones!)).toBeLessThan(down(engine));
    }
  });
  it("leaves what a scene tells, and everybody else", () => {
    const told = strides("mossloth", 0);
    expect(armsClear({ id: "mossloth", facing: "down", arms: told })).toBe(
      told,
    );
    expect(armsClear({ id: "voltkit", facing: "down" })).toBeUndefined();
    expect(stridesClear("voltkit", 0.3)).toEqual(strides("voltkit", 0.3));
  });
});
