// How Inkpurr and its copies look in "Lights On" (story/keepers/
// inkpurr-bodies.ts): the real one out of sight until light falls on it, a
// copy walking home by its own fade, and still under Reduce motion.
import { describe, expect, it } from "vitest";
import {
  INKPURR_VIEW,
  shadowFall,
} from "../../apps/client/src/story/keepers/inkpurr";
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

  it("thins a copy that stands in front of the player, a little at a time, and back", () => {
    const key = {};
    const me = { x: 600, y: 500 };
    const at = (x: number, y: number, clock: number) =>
      hidingLooks(
        key,
        state(200),
        [{ id: 4, x, y, real: false }],
        clock,
        false,
        me,
      )!.get(4)!.alpha!;
    expect(at(600, 560, 1)).toBe(1);
    const next = at(600, 560, 1 + 1 / 60);
    expect(next).toBeLessThan(1);
    expect(next).toBeGreaterThan(0.8);
    expect(at(600, 560, 2)).toBeCloseTo(0.45);
    // Behind the player, or beside, it covers nobody.
    expect(at(600, 440, 3)).toBe(1);
    expect(at(700, 560, 4)).toBe(1);
  });
});

describe("the names in the dark", () => {
  const plate = (ally: { x: number; y: number }, lightX = 200) =>
    INKPURR_VIEW.plate!(
      {
        players: [{ id: "boss", x: 876, y: 192 }],
        raid: {
          bossId: "boss",
          story: { holding: true, tries: 0, lantern: { x: lightX, y: 232 } },
        },
      } as never,
      "ally",
      { fighter: ally, me: { x: 780, y: 270 }, px: 1.5 },
    )!;

  it("shows an ally's only clear of yours", () => {
    expect(plate({ x: 800, y: 290 })).toBe(0);
    expect(plate({ x: 780, y: 520 })).toBe(1);
    const between = plate({ x: 780 + 1.08 * 2 * 46 * 1.5, y: 270 });
    expect(between).toBeGreaterThan(0);
    expect(between).toBeLessThan(1);
  });

  it("and never on the shadow, once the lantern throws it", () => {
    const onIt = { x: 1000, y: 230 };
    expect(plate(onIt)).toBe(1);
    expect(plate(onIt, 800)).toBe(0);
  });

  it("the shadow falls away from the light, whichever side it is on", () => {
    const real = { x: 876, y: 192 };
    expect(shadowFall({ x: 800, y: 232 }, real).x).toBeGreaterThan(0);
    expect(shadowFall({ x: 800, y: 232 }, real).y).toBeLessThan(0);
    expect(shadowFall({ x: 950, y: 192 }, real).x).toBeCloseTo(-1);
  });
});
