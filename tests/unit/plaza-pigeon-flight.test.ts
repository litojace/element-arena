import { describe, expect, it } from "vitest";
import {
  CROUCH_S,
  FLIGHT_S,
  flyingPigeon,
} from "../../apps/client/src/plaza/plaza-birds";

const at = (fly: number) =>
  flyingPigeon({ kind: "pigeon", x: 40, y: 60, z: 10, face: 1, fly });

describe("a pigeon taking off", () => {
  it("crouches for about 120 ms first", () => {
    expect(CROUCH_S).toBeCloseTo(0.12, 2);
  });
  it("leaves the ground on its first beat, wherever it stood", () => {
    expect(at(FLIGHT_S).beat).toBe(0);
    expect(at(FLIGHT_S - 0.5).beat).toBeCloseTo(0.5);
  });
});
