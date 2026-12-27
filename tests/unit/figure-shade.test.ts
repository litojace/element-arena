// A figure's shadow on the ground (story/comic/figure-shade.ts). Owner, 22
// Dec: the figures' shadows didn't fall the way the scenery's did, and were
// a small faint smudge the same width from the front as from the side.
import { describe, expect, it } from "vitest";
import {
  castEllipse,
  fallOf,
  shadeStyle,
  standOf,
  type Stand,
} from "../../apps/client/src/story/comic/figure-shade";
import {
  ECHO_ALPHA,
  shadeLeft,
} from "../../apps/client/src/story/comic/comic-timing";
import {
  stanceOf,
  type Stance,
} from "../../apps/client/src/story/comic/figure-box";
import type {
  GroundEnds,
  GroundLight,
} from "../../apps/client/src/story/comic/backdrops/backdrop";
import type { PaintedPose } from "../../apps/client/src/story/comic/comic-actors";
import { DAY_SUN } from "../../apps/client/src/story/comic/backdrops/shallows-ground";

/** An open door in the middle of the picture. */
const DOOR: GroundLight = { from: { x: 1800, up: 24 }, reach: 0.7, dark: 0.5 };
const at = (x: number, rest: Partial<Stand> = {}): Stand => ({
  spot: { x, bottom: 14, height: 40 },
  share: 1,
  inPicture: false,
  up: false,
  sits: false,
  ...rest,
});

describe("which way a figure's shadow falls", () => {
  it("is away from a light in the picture, by where the figure stands", () => {
    expect(fallOf(DOOR, at(20)).x).toBeLessThan(-0.8);
    expect(fallOf(DOOR, at(80)).x).toBeGreaterThan(0.8);
    const ahead = fallOf(DOOR, at(50));
    expect(ahead.x).toBeCloseTo(0);
    expect(ahead.down).toBeCloseTo(1);
  });
  it("is straight across from a light at the side", () => {
    expect(fallOf({ ...DOOR, from: "left" }, at(80))).toEqual({
      x: 1,
      down: 0,
    });
    expect(fallOf({ ...DOOR, from: "right" }, at(20))).toEqual({
      x: -1,
      down: 0,
    });
  });
  it("reads a spot in the picture's own percent for who stands in it", () => {
    // 60% of the 4:1 picture is further out than 60% of the panel.
    expect(fallOf(DOOR, at(60, { inPicture: true })).x).toBeGreaterThan(
      fallOf(DOOR, at(60)).x,
    );
  });
});

// Puddle, by the wreck, had its shadow straight below its feet, as if it hung
// over the sand, though every painted thing's fell to the right (25 Dec).
describe("the shallows' afternoon", () => {
  it("throws shadows to the right, a little toward us, all across", () => {
    for (const x of [10, 26, 50, 90]) {
      const fall = fallOf(DAY_SUN, at(x));
      expect(fall.x, `at ${x} %`).toBeGreaterThan(0.85);
      expect(fall.down, `at ${x} %`).toBeGreaterThan(0.1);
    }
  });
});

describe("a cast shadow's shape", () => {
  it("lies round the feet with no light to a side", () => {
    const { x, y, matrix } = castEllipse(0.3, { x: 0, down: 0 }, 0);
    expect([x, y]).toEqual([0, 0]);
    expect(matrix[1]).toBe(0);
    expect(matrix[3] / matrix[0]).toBeCloseTo(0.3);
  });
  it("never comes away from the feet, however long", () => {
    for (const down of [0, 0.5, 1])
      for (const reach of [0.4, 0.8, 1.5]) {
        const fall = { x: Math.sqrt(1 - down ** 2), down };
        const { x, y, matrix } = castEllipse(0.25, fall, reach);
        const [a, b, , d] = matrix.map((n) => n / 2);
        // The feet (0, 0), in the circle the matrix makes the ellipse of.
        const u = -x / a,
          v = (-y - b * u) / d;
        expect(Math.hypot(u, v), `${down} ${reach}`).toBeLessThan(0.75);
      }
  });
});

describe("the contact under the feet", () => {
  /** Its body near the ground is as wide as its feet, if `low` says nothing. */
  type Stands = Omit<Stance, "low"> & Partial<Stance>;
  const pose = (stance: Stands) =>
    ({
      figure: { left: -40, right: 40, top: -85, bottom: 0 },
      stance: { low: stance, ...stance },
    }) as PaintedPose;
  /** How wide it is up on a thing, in figure heights (`at` makes it 40 tall). */
  const wideUp = (stance: Stands, stand: Partial<Stand> = {}) => {
    const { height, "aspect-ratio": shape } = shadeStyle(
      pose(stance),
      at(50, { up: true, ...stand }),
      0,
      {},
    );
    return (parseFloat(height) * Number(shape)) / 40;
  };
  const style = (stance: Stands, floats = 0) =>
    shadeStyle(pose(stance), at(50), floats, {});

  it("is as wide as the feet in this view, not as the figure's side", () => {
    const front = style({ left: -15, right: 15, middle: 0, breadth: 40 }),
      side = style({ left: -40, right: 40, middle: 0, breadth: 60 });
    expect(parseFloat(side.height)).toBeGreaterThan(
      2 * parseFloat(front.height),
    );
  });
  it("lies under feet that are behind the middle of the picture", () => {
    expect(
      parseFloat(
        style({ left: 5, right: 35, middle: 0, breadth: 40 })["--aside"],
      ),
    ).toBeGreaterThan(0);
  });
  it("ends at the feet's line up on a thing, with no long one", () => {
    const stance = { left: -15, right: 15, middle: 0, breadth: 40 };
    const bench = shadeStyle(pose(stance), at(20, { up: true }), 0, {
      shadows: DOOR,
    });
    expect(parseFloat(bench["--down"])).toBeLessThan(20);
    expect(bench["--cast-dark"]).toBe("0");
    const floor = shadeStyle(pose(stance), at(20), 0, { shadows: DOOR });
    expect(parseFloat(floor["--down"])).toBeGreaterThan(0);
    expect(floor["--cast-dark"]).toBe("0.5");
  });
  it("lies round the feet up on a deep thing, as wide, with no long one", () => {
    // A villager on a crate's lid: a strip's was hidden behind its round body.
    const stance = { left: -15, right: 15, middle: 0, breadth: 40 };
    const up = (onDeep?: boolean) =>
      shadeStyle(pose(stance), at(20, { up: true, onDeep }), 0, {
        shadows: DOOR,
      });
    const lid = up(true),
      bench = up();
    expect(parseFloat(lid["--down"])).toBeGreaterThan(30);
    expect(lid["--cast-dark"]).toBe("0");
    const wide = (shade: Record<string, string>) =>
      parseFloat(shade.height) * Number(shade["aspect-ratio"]);
    expect(wide(lid)).toBeCloseTo(wide(bench));
  });
  it("lies on the ground under someone who floats", () => {
    const stance = { left: -15, right: 15, middle: 0, breadth: 40 };
    expect(style(stance, 6).bottom).toBe("8%");
  });
  it("lies under the body of who sits, whichever foot hangs lower", () => {
    // Halcyra on the bench: its right foot is a little lower than its left.
    const lopsided = { left: 8, right: 16, middle: 1, breadth: 32 };
    const sat = shadeStyle(pose(lopsided), at(50, { sits: true }), 0, {
      shadows: DOOR,
    });
    expect(Math.abs(parseFloat(sat["--aside"]))).toBeLessThan(5);
  });
  it("is level under someone high up, with no dark middle", () => {
    const stance = { left: -15, right: 15, middle: 0, breadth: 40 };
    const lean = (floats: number) => {
      const cast = shadeStyle(pose(stance), at(20), floats, { shadows: DOOR });
      return Math.abs(
        Number(/matrix\([^,]+, ([^,]+)/.exec(cast["--cast"])![1]),
      );
    };
    expect(lean(28)).toBeLessThan(lean(0) / 4);
    expect(
      Number(shadeStyle(pose(stance), at(20), 28, {})["--near"]),
    ).toBeLessThan(0.2);
  });
  it("is cut off where the ground stops", () => {
    // YOU at a dock's end: its shadow lay on the clouds.
    const stance = { left: -15, right: 15, middle: 0, breadth: 40 };
    const cut = (stand: Stand, groundEnds: GroundEnds) =>
      shadeStyle(pose(stance), stand, 0, { groundEnds })["clip-path"];
    const dock: GroundEnds = { right: [{ x: 1800, up: 14 }] };
    const right = (x: number) =>
      parseFloat(cut(at(x), dock).slice("polygon(".length));
    // Right at the end, half of it is gone; further in, less, then nothing.
    expect(right(50)).toBeCloseTo(50);
    expect(right(48)).toBeGreaterThan(50);
    expect(right(40)).toBeGreaterThan(100);
    // Along a round end, point by point: at the feet's line, 42% up the box.
    expect(
      cut(at(50), {
        left: [
          { x: 1900, up: 20 },
          { x: 1800, up: 14 },
        ],
      }),
    ).toContain("50.00% 58.00%");
    // Up on a thing, the ground's end is not its own.
    expect(cut(at(50, { up: true }), dock)).toBeUndefined();
  });
  it("is cut off at the ground's front edge", () => {
    // The low sun behind Tidefin threw it over the edge of the wall it is on.
    const stance = { left: -15, right: 15, middle: 0, breadth: 40 };
    const lowest = (front: number) => {
      const cut = shadeStyle(pose(stance), at(50), 0, {
        groundEnds: { front },
      })["clip-path"];
      return Math.max(
        ...cut
          .slice("polygon(".length)
          .split(", ")
          .map((point) => parseFloat(point.split(" ")[1])),
      );
    };
    // (The feet's line is 58% down the box.)
    expect(lowest(14)).toBeCloseTo(58);
    expect(lowest(12)).toBeGreaterThan(58);
    expect(lowest(10)).toBeGreaterThan(lowest(12));
  });
  it("is whole on the sand beside a dock", () => {
    const stance = { left: -15, right: 15, middle: 0, breadth: 40 };
    const cut = (x: number, groundEnds: GroundEnds) =>
      shadeStyle(pose(stance), at(x), 0, { groundEnds })["clip-path"];
    expect(cut(60, { right: [{ x: 1800, up: 14 }] })).toBeUndefined();
    expect(cut(40, { left: [{ x: 1800, up: 14 }] })).toBeUndefined();
    expect(cut(50, { front: 16 })).toBeUndefined();
  });
  it("is no wider than the post it sits on", () => {
    // Mystowl: its wings hang out past the post on both sides.
    const perched = { left: -40, right: 40, middle: 0, breadth: 60 };
    const wide = (onWide?: number) => wideUp(perched, { sits: true, onWide });
    expect(wide(0.26)).toBeCloseTo(0.26);
    expect(wide()).toBeGreaterThan(0.6);
  });
  it("is as wide as the body near the ground, up on a wide thing", () => {
    // A turtle on a doorstep: a dash between its feet, its shell far wider.
    const turtle = {
      left: -12,
      right: 12,
      middle: 0,
      breadth: 60,
      low: { left: -34, right: 30 },
    };
    expect(wideUp(turtle)).toBeGreaterThan(64 / 85);
    expect(wideUp(turtle, { onWide: 0.3 })).toBeCloseTo(0.3);
  });
  it("lies on the floor as wide as the body near the ground", () => {
    // Acorn: round and low, its leaf far narrower than its belly.
    const soft = (low: number) =>
      Number(
        /matrix\(([^,]+)/.exec(
          style({
            left: -12,
            right: 12,
            middle: 0,
            breadth: 40,
            low: { left: -low, right: low },
          })["--cast"],
        )![1],
      );
    expect(soft(35)).toBeGreaterThan(70 / 85);
    expect(soft(10)).toBeGreaterThan(40 / 85);
  });
  it("is as wide as the body with one foot lifted", () => {
    // Halcyra, hopping on the photo stand: a dot lay under it.
    const oneFoot = {
      left: -9,
      right: -4,
      middle: 0,
      breadth: 40,
      low: { left: -14, right: 12 },
    };
    expect(wideUp(oneFoot)).toBeGreaterThan(26 / 85);
    // On a narrow top it still stays on it.
    expect(wideUp(oneFoot, { onWide: 0.1 })).toBeCloseTo(0.1);
  });
  it("lies under the whole of who floats, not under its lowest curl", () => {
    // Fizz, tipped over: its lowest curl is far left of its middle.
    const tipped = { left: -38, right: -26, middle: 2, breadth: 45 };
    expect(parseFloat(style(tipped)["--aside"])).toBeLessThan(-50);
    expect(Math.abs(parseFloat(style(tipped, 4)["--aside"]))).toBeLessThan(5);
    expect(parseFloat(style(tipped, 4).height)).toBeGreaterThan(
      parseFloat(style(tipped).height),
    );
  });
});

describe("how a figure stands, by its pixels", () => {
  const SIZE = 60;
  /** A picture with these boxes of it filled (left, top, width, height). */
  const picture = (...boxes: [number, number, number, number][]) => {
    const data = new Uint8ClampedArray(SIZE * SIZE * 4);
    for (const [left, top, wide, high] of boxes)
      for (let y = top; y < top + high; y++)
        for (let x = left; x < left + wide; x++)
          data[(y * SIZE + x) * 4 + 3] = 255;
    return data;
  };

  it("finds the feet's span under a wider body", () => {
    const data = picture([10, 5, 40, 40], [20, 45, 12, 5]);
    const stance = stanceOf(data, SIZE, {
      left: 10,
      top: 5,
      right: 50,
      bottom: 50,
    });
    expect(stance.left).toBeCloseTo(20, 0);
    expect(stance.right).toBeCloseTo(32, 0);
    expect(stance.middle).toBeCloseTo((1600 * 30 + 60 * 26) / 1660);
    expect(stance.breadth).toBeCloseTo((40 * 40 + 12 * 5) / 45);
    // Near the ground there is body, not feet alone.
    expect(stance.low.right - stance.low.left).toBeGreaterThan(30);
  });

  // Auntie Ladle's shadow reached one pair of feet and left the other on bare
  // ground (chapter 6, 23 Dec).
  it("reaches both pairs of a tortoise's feet", () => {
    const data = picture([5, 20, 50, 20], [8, 40, 8, 10], [44, 40, 8, 10]);
    const stance = stanceOf(data, SIZE, {
      left: 5,
      top: 20,
      right: 55,
      bottom: 50,
    });
    expect(stance.left).toBeLessThanOrEqual(8);
    expect(stance.right).toBeGreaterThanOrEqual(52);
  });

  // Mystowl's shadow lay under one wing: its tip hung a hair under the
  // other's (23 Dec).
  it("lies under both wings, though one hangs a little lower", () => {
    const data = picture([10, 0, 40, 46], [10, 46, 10, 2], [40, 46, 10, 4]);
    const { left, right } = stanceOf(data, SIZE, {
      left: 10,
      top: 0,
      right: 50,
      bottom: 50,
    });
    expect(left).toBeLessThan(20);
    expect(right).toBeGreaterThan(45);
  });
});

describe("who is up on a thing", () => {
  const who = { who: "lumoth", pose: "idle", facing: "down" } as const;
  const spot = { x: 50, bottom: 30, height: 20 };

  it("is who stands on one, and nobody in the air over the floor", () => {
    expect(standOf({ ...who, mood: "happy", spot, on: "the step" }, 1).up).toBe(
      true,
    );
    expect(
      standOf({ ...who, mood: "happy", spot, on: "the air", floats: 5 }, 1).up,
    ).toBe(false);
  });
});

describe("what is left of a shadow", () => {
  it("is all of it under someone solid, on the ground", () => {
    expect(shadeLeft(0, 1)).toEqual({ size: 1, dark: 1 });
    expect(shadeLeft(0, 0).dark).toBe(0);
  });

  it("is still plain under an Echo", () => {
    expect(shadeLeft(0, ECHO_ALPHA).dark).toBeGreaterThan(0.8);
  });

  it("is wider and paler the higher its figure is", () => {
    // (Smaller and as dark, Lumoth's by the lamp read as a stain.)
    const [low, high] = [shadeLeft(4, 1), shadeLeft(28, 1)];
    expect(high.size).toBeGreaterThan(low.size);
    expect(low.size).toBeGreaterThan(1);
    expect(high.dark).toBeLessThan(low.dark);
    expect(high.dark).toBeGreaterThan(0.2);
  });

  it("draws in and pales as a hop takes its figure off the ground", () => {
    // Coral's and Puddle's cheer: the feet well up, all the shadow under them.
    const hops = [0, 0.05, 0.1, 0.2].map((hop) => shadeLeft(0, 1, hop));
    expect(hops[0]).toEqual({ size: 1, dark: 1 });
    for (const [i, { size, dark }] of hops.slice(1).entries()) {
      expect(size).toBeLessThan(hops[i].size);
      expect(dark).toBeLessThan(hops[i].dark);
    }
    expect(hops[3].dark).toBeLessThan(0.6);
    // (Never gone: a hop is no blink.)
    expect(hops[3].dark).toBeGreaterThan(0.3);
  });
});
