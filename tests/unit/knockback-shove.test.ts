import { describe, expect, it } from "vitest";
import { knockbackShove } from "../../apps/client/src/battle/knockback-shove";

// Your fighter after the replay, and the same replay without the push.
const local = { x: 120, y: 450 };
describe("which correction is drawn as a shove", () => {
  it("the push a hit gave, as the replay moved you", () => {
    expect(knockbackShove(local, { x: 100, y: 450 }, { x: 20, y: 0 })).toEqual({
      x: 20,
      y: 0,
    });
  });
  it("a push a wall cut short, or slid along it", () => {
    expect(knockbackShove(local, { x: 108, y: 446 }, { x: 20, y: 0 })).toEqual({
      x: 12,
      y: 4,
    });
  });
  it("never a push it can't work out, nor none", () => {
    expect(knockbackShove(local, undefined, { x: 20, y: 0 })).toBeUndefined();
    expect(
      knockbackShove(local, { x: 100, y: 450 }, undefined),
    ).toBeUndefined();
    expect(knockbackShove(local, local, { x: 20, y: 0 })).toBeUndefined();
  });
  it("never a move far past the push or the other way (a blink, a teleport)", () => {
    expect(
      knockbackShove(local, { x: -200, y: 450 }, { x: 20, y: 0 }),
    ).toBeUndefined();
    expect(
      knockbackShove(local, { x: 140, y: 450 }, { x: 20, y: 0 }),
    ).toBeUndefined();
    expect(
      knockbackShove(local, { x: 120, y: 430 }, { x: 20, y: 0 }),
    ).toBeUndefined();
  });
});
