// How Inkpurr and its copies look in "Lights On" (story/keepers/
// inkpurr-bodies.ts): the real one out of sight until light falls on it, a
// copy walking home by its own fade, and still under Reduce motion.
import { describe, expect, it } from "vitest";
import {
  hidingLooks,
  type HidingBody,
} from "../../apps/client/src/story/keepers/inkpurr-bodies";

const real: HidingBody = { id: 0, x: 878, y: 196, real: true };
const state = (lightX: number, holding = true) =>
  ({
    time: 5,
    players: [],
    raid: {
      story: { holding, tries: 0, lantern: { x: lightX, y: 230 } },
      lanterns: [{ x: 400, y: 250, lit: false, hits: 0 }],
      lights: [{ x: lightX, y: 230, radius: 150, until: 99, carried: true }],
      warnings: [],
      decoys: [{}],
    },
  }) as never;

describe("Inkpurr hiding", () => {
  it("draws nothing its own way outside the phase", () => {
    expect(hidingLooks({}, state(0, false), [real], 1, false)).toBeUndefined();
  });

  it("shows the real one only as the light comes near, with no flickering moon", () => {
    const look = (x: number) =>
      hidingLooks({}, state(x), [real], 1, false)!.get(0)!;
    expect(look(200).alpha).toBeLessThan(0.2);
    expect(look(860).alpha).toBe(1);
    expect(look(860).flicker).toBe(false);
  });

  it("turns a copy the way it walks, and fades it in place under Reduce motion", () => {
    for (const reduced of [false, true]) {
      const key = {};
      const at = (x: number, clock: number, home?: true) =>
        hidingLooks(
          key,
          state(200),
          [{ id: 4, x, y: 500, real: false, home }],
          clock,
          reduced,
        )!.get(4)!;
      at(600, 1);
      expect(at(590, 1.05).angle).toBeCloseTo(Math.PI);
      at(580, 1.1, true);
      const later = at(500, 1.35, true);
      expect(later.x).toBe(reduced ? 590 : undefined);
      expect(later.alpha).toBeCloseTo(reduced ? 0.5 : 1);
    }
  });
});
