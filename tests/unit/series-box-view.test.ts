import { describe, expect, it } from "vitest";
import measured from "../../scripts/series/box-3d/blender-corners.json";
import {
  BODY,
  isSeen,
  lidOf,
  outOf,
  type Block,
} from "../../scripts/series/props/box-panels";
import { BOX } from "../../scripts/series/props/box-size";
import { knockedPlank } from "../../scripts/series/props/box-knocked-plank";
import { sprungBoard } from "../../scripts/series/props/box-side-board";
import { PLANK_SEAMS } from "../../scripts/series/props/box-wood";
import {
  FRONT,
  MIDDLE,
  seenBox,
  heldView,
  tippedUp,
  viewIn,
  type BoxView,
  type Spot3,
} from "../../scripts/series/props/box-view";

/** Of the box's 100 units of width: a tenth of a pixel in the closest shot. */
const NEAR_ENOUGH = 0.01;

interface Measured {
  view: BoxView;
  corners: { spot: Spot3; at: [number, number] }[];
}
const sidesSeen = (view: Partial<BoxView>, block: Block = BODY) => {
  const seen = seenBox({ ...FRONT, ...view });
  return (Object.keys(block) as (keyof Block)[])
    .filter((side) => isSeen(seen, block[side]))
    .sort();
};

describe("the box from any side", () => {
  it.each(Object.entries(measured as unknown as Record<string, Measured>))(
    "has every corner where Blender's camera sees it: %s",
    (_, { view, corners }) => {
      const seen = seenBox(view),
        [x, y] = seen.at([0, MIDDLE, 0]);
      expect(corners).toHaveLength(48);
      for (const { spot, at } of corners) {
        const drawn = seen.at(spot);
        expect(Math.abs(drawn[0] - x - at[0])).toBeLessThan(NEAR_ENOUGH);
        expect(Math.abs(drawn[1] - y - at[1])).toBeLessThan(NEAR_ENOUGH);
      }
    },
  );

  it("is the box of the first cuts until a shot says otherwise", () => {
    const seen = seenBox(FRONT);
    // Its front flat, its foot's near edge where the film puts it.
    const near: [Spot3, number, number][] = [
      [[-50, 0, -45], -50, 0],
      [[50, 0, -45], 50, 0],
      [[50, 58, -45], 50, -58],
    ];
    for (const [spot, x, y] of near) {
      expect(seen.at(spot)[0]).toBeCloseTo(x, 1);
      expect(seen.at(spot)[1]).toBeCloseTo(y, 1);
    }
    // The lid's far edge, as it was drawn by hand: 90 wide, 79 up.
    const [x, y] = seen.at([53, 70, 48]);
    expect(Math.abs(x - 45)).toBeLessThan(0.6);
    expect(Math.abs(y + 79)).toBeLessThan(0.8);
  });

  it("shows only the sides that face us", () => {
    expect(sidesSeen({}, lidOf())).toEqual(["front", "top"]);
    expect(sidesSeen({ turn: 35 })).toEqual(["front", "right", "top"]);
    expect(sidesSeen({ turn: -35 })).toEqual(["front", "left", "top"]);
    expect(sidesSeen({ turn: 180 }, lidOf())).toEqual(["back", "top"]);
    // Held overhead: its foot, and no lid's top.
    expect(sidesSeen({ above: -38 })).toEqual(["front", "under"]);
    expect(sidesSeen({ above: -38 }, lidOf())).toEqual(["front", "under"]);
  });

  it("has its eye where the set has it", () => {
    const eye = { x: 600, y: 300, far: 900 };
    const level = viewIn({ eye, box: { x: 600, y: 300 + MIDDLE } });
    expect(level.above).toBeCloseTo(0);
    // (The lid's top is a line above it; of its edge a little shows below.)
    expect(sidesSeen(level, lidOf())).toEqual(["front", "under"]);
    const low = viewIn({ eye, box: { x: 600, y: 600 } });
    expect(low.above).toBeGreaterThan(15);
    // Far to our left, we see round its right side.
    const left = viewIn({ eye, box: { x: 200, y: 600 } });
    expect(sidesSeen(left)).toContain("right");
    // Half as large in the picture, it is twice as far off for its size.
    const small = viewIn({
      eye,
      box: { x: 600, y: 300 + MIDDLE / 2, size: 0.5 },
    });
    expect(small.far).toBeCloseTo(1800);
  });

  it("stays nearly level with whoever wears or holds it", () => {
    const high = { ...FRONT, turn: 20, above: 32 };
    expect(heldView(high)).toEqual({ ...high, above: 14 });
    const low = { ...high, above: -6 };
    expect(heldView(low)).toEqual(low);
  });

  it("springs its board out on its right, the foot staying", () => {
    const seen = seenBox(FRONT);
    const xs = sprungBoard(1).flatMap(({ spots }) =>
      spots.map((spot) => ({ x: seen.at(spot)[0], up: spot[1] })),
    );
    const top = Math.max(...xs.filter(({ up }) => up > 50).map(({ x }) => x)),
      foot = Math.max(...xs.filter(({ up }) => up < 5).map(({ x }) => x));
    expect(top).toBeGreaterThan(60);
    expect(foot).toBeLessThan(55);
    expect(Math.min(...xs.map(({ x }) => x))).toBeGreaterThan(40);
  });

  it.each([
    ["left", -1],
    ["right", 1],
  ] as const)("knocks out its middle plank on the %s only", (side, way) => {
    const pieces = knockedPlank({ side, out: 1 }),
      spots = pieces.flatMap((it) => it.spots),
      from = 50 * way,
      to = 54.6 * way;
    for (const [x, up] of spots) {
      expect([from, to]).toContainEqual(expect.closeTo(x));
      expect(PLANK_SEAMS).toContain(up);
    }
    // Every piece of it looks out of the plank, or it would not be drawn.
    const [low, high] = PLANK_SEAMS,
      middle = [(from + to) / 2, (low + high) / 2, 0];
    for (const { spots, panel } of pieces) {
      const out = outOf(panel);
      const off = spots[0].reduce(
        (sum, v, i) => sum + (v - middle[i]) * out[i],
        0,
      );
      expect(off).toBeGreaterThan(0);
    }
    // At rest it lies in its side.
    for (const { spots } of knockedPlank({ side, out: 0 }))
      for (const [x] of spots) expect(x).toBeCloseTo(from);
  });

  it("tips over its nearest bottom corner, which stays where it is", () => {
    const view = { ...FRONT, turn: -16, above: 20 },
      stands: Spot3 = [-BOX.half, 0, -BOX.deep / 2],
      behind: Spot3 = [-BOX.half, 0, BOX.deep / 2];
    const at = { x: 500, y: 700 },
      tipped = tippedUp(at, view, 7);
    const down = (from: typeof at, seen: BoxView, spot: Spot3) => {
      const [x, y] = seenBox(seen).at(spot);
      return { x: from.x + x, y: from.y + y };
    };
    const was = down(at, view, stands),
      is = down(tipped, tipped.view, stands);
    expect(is.x).toBeCloseTo(was.x, 6);
    expect(is.y).toBeCloseTo(was.y, 6);
    // Its back comes up off the ground.
    expect(down(tipped, tipped.view, behind).y).toBeLessThan(
      down(at, view, behind).y - 3,
    );
  });

  it("says so when the camera would be inside it", () => {
    expect(() => seenBox({ ...FRONT, far: 60 })).toThrow(/60 off its middle/);
  });
});
