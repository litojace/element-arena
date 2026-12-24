import { describe, expect, it } from "vitest";
import {
  reachLimbs,
  sewOn,
  type RaisedArms,
} from "../../apps/client/src/champion-redesign/rig-limbs";
import type { Redesign } from "../../apps/client/src/champion-redesign/registry";

const design = {
  armReach: { slide: 4, length: 1.5 },
} as Redesign;
const DOWN: RaisedArms = { armL: false, armR: false };
const BOTH = { drawn: { armL: true, armR: true } };
/** Both arms turned outward by `turn`, from the front. */
const arms = (turn: number) => ({
  armL: { x: 0, rotation: turn, scaleY: 1 },
  armR: { x: 0, rotation: -turn, scaleY: 1 },
});

describe("a redesigned champion's raised arms", () => {
  it("rest at small turns and are raised at large ones", () => {
    expect(reachLimbs(design, arms(0.2), "down", DOWN, BOTH)).toEqual(DOWN);
    expect(reachLimbs(design, arms(1.2), "down", DOWN, BOTH)).toEqual({
      armL: true,
      armR: true,
    });
  });

  it("don't flicker between the two drawings at one angle", () => {
    const up = reachLimbs(design, arms(0.7), "down", DOWN, BOTH);
    expect(reachLimbs(design, arms(0.55), "down", up, BOTH).armL).toBe(true);
    expect(reachLimbs(design, arms(0.55), "down", DOWN, BOTH).armL).toBe(false);
  });

  it("turned inward, across the belly, are not raised", () => {
    expect(reachLimbs(design, arms(-1.2), "down", DOWN, BOTH)).toEqual(DOWN);
  });

  it("leave an arm that holds something as it is", () => {
    const held = arms(1.2);
    expect(
      reachLimbs(design, held, "down", DOWN, { ...BOTH, still: "armR" }).armR,
    ).toBe(false);
    expect(held.armR).toEqual({ x: 0, rotation: -1.2, scaleY: 1 });
  });

  it("keep the resting drawing, at its own length, where a skin wears something", () => {
    const one = { drawn: { armL: true, armR: false } };
    const turned = arms(1.2);
    expect(reachLimbs(design, turned, "down", DOWN, one)).toEqual({
      armL: true,
      armR: false,
    });
    expect(turned.armR.scaleY).toBeGreaterThan(1);
  });
});

describe("a costume's pieces on the swinging scarf layer", () => {
  it("give a little with the wearer but never slide off its back", () => {
    for (const swing of [-0.55, -0.25, 0.3, 0.8]) {
      const cape = { rotation: swing };
      sewOn(cape);
      expect(Math.sign(cape.rotation)).toBe(Math.sign(swing));
      expect(Math.abs(cape.rotation)).toBeLessThan(0.08);
    }
  });

  it("move as freely as before in small sways", () => {
    const cape = { rotation: 0.02 };
    sewOn(cape);
    expect(cape.rotation).toBeCloseTo(0.02, 2);
  });
});
