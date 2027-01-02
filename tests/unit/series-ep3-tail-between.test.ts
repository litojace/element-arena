import { describe, expect, it, vi } from "vitest";
import { tailBetween } from "../../scripts/series/episodes/ep3/clips/tail-between";
import {
  gripOf,
  type CoilTail,
} from "../../scripts/series/episodes/ep3/props/coil-tail";

/** (No rig is drawn here: what draws one is only a name.) */
vi.mock("phaser", () => ({ default: {} }));
vi.hoisted(() => vi.stubGlobal("Path2D", class {}));

const ON_FLOOR: CoilTail = {
    spine: [
      [0, 0, 8],
      [-60, 5, 10],
      [-120, 5, 10],
    ],
    lies: 3,
  },
  IN_AIR: CoilTail = {
    spine: [
      [0, 0, 8],
      [-20, -60, 10],
      [-40, -120, 10],
    ],
  };

/** In shot 51 it let go of the floor in one picture, and lay askew. */
describe("episode 3: a tail on its way from one line to another", () => {
  it("lets go of the floor bit by bit", () => {
    expect(gripOf(tailBetween(ON_FLOOR, IN_AIR, 0))).toBe(1);
    expect(gripOf(tailBetween(ON_FLOOR, IN_AIR, 0.1))).toBeCloseTo(0.9);
    expect(gripOf(tailBetween(ON_FLOOR, IN_AIR, 1))).toBe(0);
    expect(tailBetween(ON_FLOOR, IN_AIR, 0.1).lies).toBeGreaterThan(3);
  });
  it("is never turned by its body while both its lines lie there", () => {
    expect(gripOf(tailBetween(ON_FLOOR, ON_FLOOR, 0.5))).toBe(1);
  });
});
