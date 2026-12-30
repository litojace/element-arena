import { describe, expect, it } from "vitest";
import {
  chainOf,
  posed,
  type Spine,
} from "../../scripts/series/engine/tail-chain";

/** It turns tight at its root, as a tail seen from behind does. */
const SPINE: Spine = [
  [100, 150, 6],
  [108, 158, 8],
  [120, 157, 11],
  [140, 148, 13],
  [160, 120, 9],
];
const STILL = 0.3;

describe("the film's tails", () => {
  it("keep the part at the root exactly where the drawing has it", () => {
    const rest = chainOf(SPINE),
      held = posed(rest, { bends: [-40, 20, 60] }, undefined, STILL),
      last = Math.floor(STILL * (rest.length - 1));
    for (let i = 0; i <= last; i++) {
      expect(held[i].x).toBeCloseTo(rest[i].x, 6);
      expect(held[i].y).toBeCloseTo(rest[i].y, 6);
    }
  });
  it("move past it, as long as they were", () => {
    const rest = chainOf(SPINE),
      held = posed(rest, { bends: [-40, 20, 60] }, undefined, STILL),
      long = (chain: typeof rest) =>
        chain
          .slice(1)
          .reduce(
            (sum, it, i) =>
              sum + Math.hypot(it.x - chain[i].x, it.y - chain[i].y),
            0,
          );
    expect(held.at(-1)!.y).not.toBeCloseTo(rest.at(-1)!.y, 0);
    expect(long(held)).toBeCloseTo(long(rest), 6);
  });
  it("lie along the floor of one who is laid over, whatever they are told", () => {
    const rest = chainOf(SPINE),
      [turn, under] = [74, 12],
      by = (turn * Math.PI) / 180,
      deepest = (chain: typeof rest) =>
        Math.max(
          ...chain.map(
            ({ x, y, half }) => y * Math.cos(by) - x * Math.sin(by) + half,
          ),
        ),
      bends = [-150, -130, -100];
    expect(deepest(posed(rest, { bends }))).toBeGreaterThan(under + 10);
    const lies = posed(rest, { bends }, { under, turn });
    expect(deepest(lies)).toBeLessThan(under + 1.5);
  });
});
