import { afterEach, describe, expect, it } from "vitest";
import type Phaser from "phaser";
import { setMyId } from "../../apps/client/src/app/app-state";
import {
  FLOOR_SCREENS,
  floorBudget,
  leastWorth,
  type Room,
} from "../../apps/client/src/skill-light/floor-budget";

afterEach(() => setMyId(""));

const FRAME = 1000 / 60;
interface Light {
  by: string;
  x?: number;
  wide?: number;
  light?: number;
}
/** A fight on a phone: `play` gives each light's room, frame by frame. */
function fight() {
  const main = { width: 844, height: 390, zoom: 1, midPoint: { x: 0, y: 0 } },
    budget = floorBudget({ cameras: { main } } as unknown as Phaser.Scene);
  let now = 0;
  return (frames: number, lights: Light[]): Room[][] =>
    Array.from({ length: frames }, () => {
      now += FRAME;
      return lights.map(({ by, x = 0, wide = 90, light = 0.6 }) =>
        budget.room(now, { x, y: 0 }, wide, light, by),
      );
    });
}
/** The most any light's room changes from one frame to the next. */
const steepest = (frames: Room[][]) =>
  Math.max(
    ...frames
      .slice(1)
      .flatMap((now, i) =>
        now.flatMap((r, k) => [
          Math.abs(r.keep - frames[i][k].keep),
          Math.abs(r.second - frames[i][k].second),
        ]),
      ),
  );
const kits = (n: number, more: Partial<Light> = {}) =>
  Array.from({ length: n }, (_, i) => ({ by: `p${i}`, ...more }));

describe("the light a floor holds at once", () => {
  it("draws two fighters' light whole, each as wide as the widest kit's", () => {
    // Mossloth's 0.35 of a screen, the most of any.
    const wide = Math.sqrt((0.35 * 844 * 390) / (4 * 0.78));
    for (const lights of fight()(60, kits(2, { wide })))
      for (const room of lights) expect(room).toEqual({ keep: 1, second: 1 });
  });

  it("gives up the second layer from the third fighter on, and takes it back", () => {
    const play = fight();
    play(30, kits(2));
    const crowd = play(40, kits(3)),
      volley = play(60, kits(2)),
      after = play(200, kits(2));
    expect(crowd.at(-1)!.map((r) => r.second)).toEqual([0, 0, 0]);
    // A brawl between two volleys is still a brawl.
    expect(volley.at(-1)!.map((r) => r.second)).toEqual([0, 0]);
    expect(after.at(-1)!.map((r) => r.second)).toEqual([1, 1]);
    expect(steepest(crowd)).toBeLessThan(0.1);
    expect(steepest(after)).toBeLessThan(0.1);
  });

  it("thins the faintest and farthest first and the player's own last", () => {
    setMyId("me");
    const frames = fight()(60, [
        { by: "me", x: 400, wide: 200, light: 0.2 },
        { by: "near", wide: 200, light: 0.9 },
        { by: "far", x: 420, wide: 200, light: 0.9 },
        { by: "faint", wide: 200, light: 0.2 },
        ...kits(4, { wide: 200, light: 0.5 }),
      ]),
      [me, near, far, faint] = frames.at(-1)!.map((r) => r.keep);
    expect(me).toBe(1);
    expect(near).toBeGreaterThan(far);
    expect(far).toBeGreaterThanOrEqual(faint);
    expect(faint).toBe(0);
    expect(steepest(frames)).toBeLessThan(0.3);
  });

  it("has room for all until the area is used up", () => {
    const one = { worth: 0.5, area: FLOOR_SCREENS / 2 };
    expect(leastWorth([one, one], FLOOR_SCREENS)).toBe(0);
    expect(leastWorth([one, one, { ...one, worth: 0.1 }], FLOOR_SCREENS)).toBe(
      0.1,
    );
  });
});
