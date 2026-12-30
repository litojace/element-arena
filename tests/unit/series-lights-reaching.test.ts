import { describe, expect, it } from "vitest";
import {
  lying,
  reaching,
  type Lit,
} from "../../scripts/series/episodes/ep2/kitchen/surfaces";

const FLOOR = lying([0, 4], [0, 2], 0);
const lamp = (x: number, up: number, reach: number): Lit => ({
  ...{ at: { x, y: 1, up }, reach, power: 1 },
  color: [1, 1, 1],
});

describe("the lights a surface is lit by", () => {
  it("has every one that gets to any of it", () => {
    const [over, beside] = [lamp(2, 1.5, 2), lamp(5, 0, 1.2)];
    expect(reaching(FLOOR, [over, beside])).toEqual([over, beside]);
  });
  it("leaves out those that end before it", () => {
    expect(reaching(FLOOR, [lamp(2, 3, 2.9), lamp(-3, 0, 2)])).toEqual([]);
  });
});
