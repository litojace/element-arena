import { describe, expect, it } from "vitest";
import { wayDown } from "../../apps/client/src/training/line-place";

/* The training's line under its bar, where a match's orb comes to lie. */

const LINE = { x: 200, y: 60, w: 440, h: 38 };
const orb = (x: number, y: number) => ({ x, y, w: 40, h: 40 });

describe("the line and an orb under it", () => {
  it("stays where it is without one", () => {
    expect(wayDown(LINE, [], [])).toBe(0);
    expect(wayDown(LINE, [orb(440, 120)], [])).toBe(0);
  });
  it("goes just below it", () => {
    expect(wayDown(LINE, [orb(440, 50)], [])).toBe(34);
  });
  it("goes away where the fighters' names are", () => {
    const fighter = { x: 360, y: 110, w: 130, h: 130 };
    expect(wayDown(LINE, [orb(440, 50)], [fighter])).toBeUndefined();
    // (Not for a fighter beside it.)
    expect(wayDown(LINE, [orb(440, 50)], [{ ...fighter, x: 660 }])).toBe(34);
  });
});
