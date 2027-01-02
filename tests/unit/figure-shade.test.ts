// A figure's one soft shadow on the ground (story/comic/figure-shade.ts). Owner,
// 31 Dec: everybody in the story had two, one pale and one dark; now one each,
// as the films draw it.
import { describe, expect, it } from "vitest";
import {
  farther,
  shadeBox,
  shadeOf,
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
import type { GroundEnds } from "../../apps/client/src/story/comic/backdrops/backdrop";
import type { PaintedPose } from "../../apps/client/src/story/comic/comic-actors";

const at = (x: number, rest: Partial<Stand> = {}): Stand => ({
  spot: { x, bottom: 14, height: 40 },
  share: 1,
  inPicture: false,
  up: false,
  sits: false,
  ...rest,
});

/** Its body near the ground is as wide as its feet, and no tail lies there,
 *  if nothing says so. */
type Stands = Omit<Stance, "low" | "lies"> & Partial<Stance>;
/** One 85 rig units tall. */
const pose = (stance: Stands) =>
  ({
    figure: { left: -40, right: 40, top: -85, bottom: 0 },
    stance: { low: stance, lies: stance, ...stance },
  }) as PaintedPose;
const FEET = { left: -15, right: 15, middle: 0, breadth: 40 };
/** The shape of its shadow, in figure heights. */
const shapeOf = (stance: Stands, stand: Partial<Stand> = {}, floats = 0) =>
  shadeOf(pose(stance), at(50, stand), floats).shape;
const wide = (...of: Parameters<typeof shapeOf>) =>
  shadeBox(shapeOf(...of)).wide;
const aside = (stance: Stands, stand: Partial<Stand> = {}, floats = 0) =>
  shadeOf(pose(stance), at(50, stand), floats).aside;
const style = (
  stance: Stands,
  stand = at(50),
  groundEnds?: GroundEnds,
  floats = 0,
) =>
  shadeStyle(shadeOf(pose(stance), stand, floats), stand, floats, groundEnds);

describe("a figure's shadow", () => {
  it("is darkest under the feet, and as far to its rim on either side", () => {
    const { half, tail } = shapeOf(FEET);
    expect(tail).toEqual({ left: 0, right: 0 });
    expect(half).toBeGreaterThan(15 / 85);
    expect(aside(FEET)).toBe(0);
    expect(style(FEET)["--feet"]).toBe("50.00%");
  });
  it("is as wide as the feet in this view", () => {
    expect(wide({ ...FEET, left: -40, right: 40 })).toBeGreaterThan(
      2 * wide(FEET),
    );
  });
  it("lies under feet that are behind the middle of the picture", () => {
    const behind = { ...FEET, left: 5, right: 35 };
    expect(aside(behind)).toBeCloseTo(20 / 85);
    expect(parseFloat(style(behind)["--aside"])).toBeGreaterThan(0);
  });
  it("stays under the feet as its figure gets smaller down a road", () => {
    // Where its darkest spot is from the middle of the figure's line, in
    // figure heights, with `size` laid on as the browser does.
    const from = (stance: Stands, size: number) => {
      const shade = shadeOf(pose(stance), at(50), 0);
      const { wide, high } = shadeBox(shade.shape);
      const css = style(stance);
      const moves = [
        ...farther(size).matchAll(/(translate|scale)\((.+?\)?)\)/g),
      ];
      let [x, y, k] = [0, 0, 1];
      for (const [, how, by] of moves) {
        if (how === "scale") {
          k *= Number(by);
          continue;
        }
        const [dx, dy] = css[by.slice(4, -1)].split(",").map(parseFloat);
        x += (k * dx * wide) / 100;
        y += (k * dy * high) / 100;
      }
      return {
        x: shade.aside + x,
        // (Down from the line.)
        y: (shade.below - 0.5) * high + y,
      };
    };
    const behind = { ...FEET, left: 5, right: 35 };
    const near = from(behind, 1),
      far = from(behind, 0.4);
    expect(near.x).toBeCloseTo(20 / 85);
    expect(far.x).toBeCloseTo(0.4 * near.x);
    expect(far.y).toBeCloseTo(0.4 * near.y);
  });
  it("is as wide as the body near the ground", () => {
    // Acorn: round and low, its leaf far narrower than its belly.
    const belly = (low: number) =>
      wide({ ...FEET, low: { left: -low, right: low } });
    expect(belly(35)).toBeGreaterThan(70 / 85);
  });
  it("is never a dot", () => {
    expect(wide({ left: -1, right: 1, middle: 0, breadth: 4 })).toBeCloseTo(
      0.24,
    );
  });
});

describe("a tail on the ground", () => {
  const tailed = { ...FEET, lies: { left: -50, right: 15 } };
  it("has no shadow of its own: the one reaches a little past its end", () => {
    const { half, tail } = shapeOf(tailed);
    expect(half).toBe(shapeOf(FEET).half);
    expect(tail.right).toBe(0);
    expect(half + tail.left).toBeGreaterThan(50 / 85);
    expect(half + tail.left).toBeLessThan(50 / 85 + 0.15);
  });
  it("leaves the darkest spot under the feet", () => {
    expect(aside(tailed)).toBe(0);
    const { "--feet": feet, "--aside": moved } = style(tailed);
    // (Its box is longer to the left: its middle is that way, its feet aren't.)
    expect(parseFloat(feet)).toBeGreaterThan(55);
    expect(parseFloat(moved)).toBeCloseTo(50 - parseFloat(feet));
  });
  it("is not reached for in the air, nor up on a thing", () => {
    const none = { left: 0, right: 0 };
    expect(shapeOf(tailed, {}, 5).tail).toEqual(none);
    expect(shapeOf(tailed, { up: true }).tail).toEqual(none);
  });
});

describe("where a shadow lies", () => {
  it("ends at the feet's line up on a thing", () => {
    const down = (stand: Partial<Stand>) =>
      shadeOf(pose(FEET), at(20, stand), 0).below;
    expect(down({ up: true })).toBeLessThan(0.2);
    expect(down({})).toBeGreaterThan(0.3);
    // A villager on a crate's lid: a strip's was hidden behind its round body.
    expect(down({ up: true, onDeep: true })).toBe(down({}));
    expect(wide(FEET, { up: true, onDeep: true })).toBe(
      wide(FEET, { up: true }),
    );
  });
  it("lies on the ground under someone who floats", () => {
    expect(style(FEET, at(50), undefined, 6).bottom).toBe("8%");
  });
  it("lies under the body of who sits, whichever foot hangs lower", () => {
    // Halcyra on the bench: its right foot is a little lower than its left.
    const lopsided = { left: 8, right: 16, middle: 1, breadth: 32 };
    expect(Math.abs(aside(lopsided, { sits: true }))).toBeLessThan(0.02);
  });
  it("is cut off where the ground stops", () => {
    // YOU at a dock's end: its shadow lay on the clouds.
    const cut = (stand: Stand, groundEnds: GroundEnds) =>
      style(FEET, stand, groundEnds)["clip-path"];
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
    const lowest = (front: number) => {
      const cut = style(FEET, at(50), { front })["clip-path"];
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
    const cut = (x: number, groundEnds: GroundEnds) =>
      style(FEET, at(x), groundEnds)["clip-path"];
    expect(cut(60, { right: [{ x: 1800, up: 14 }] })).toBeUndefined();
    expect(cut(40, { left: [{ x: 1800, up: 14 }] })).toBeUndefined();
    expect(cut(50, { front: 16 })).toBeUndefined();
  });
  it("ends at the back edge of the thing it is up on", () => {
    // Cindrake on the rock: the dark lay on the sand far behind it too.
    const cut = (onBack?: number) =>
      style(FEET, at(50, { up: true, onBack }))["clip-path"];
    expect(cut()).toBeUndefined();
    const from = (onBack: number) => parseFloat(cut(onBack).slice(6));
    // (At the feet's line, 82% down; higher up, more of it shows.)
    expect(from(14)).toBeCloseTo(82);
    expect(from(15)).toBeLessThan(from(14));
    expect(from(40)).toBe(0);
  });
  it("is no wider than the post it sits on", () => {
    // Mystowl: its wings hang out past the post on both sides.
    const perched = { left: -40, right: 40, middle: 0, breadth: 60 };
    const perch = (onWide?: number) =>
      wide(perched, { up: true, sits: true, onWide });
    expect(perch(0.26)).toBeCloseTo(0.26);
    expect(perch()).toBeGreaterThan(0.6);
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
    expect(wide(turtle, { up: true })).toBeGreaterThan(64 / 85);
    expect(wide(turtle, { up: true, onWide: 0.3 })).toBeCloseTo(0.3);
  });
  it("lies under the legs of who sits up on a thing, whatever trails behind", () => {
    // Up on the frozen wave, its cape out behind it: the dark went with the
    // cape, away from the feet (chapter 2, "together").
    const caped = {
      left: 20,
      right: 30,
      middle: 10,
      breadth: 40,
      low: { left: -40, right: 12 },
    };
    const sits = { up: true, sits: true };
    const middle = aside(caped, sits) * 85,
      half = shapeOf(caped, sits).half * 85;
    expect(middle).toBeCloseTo(-5);
    expect(middle + half).toBeGreaterThan(30);
    expect(middle - half).toBeLessThan(-40);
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
    expect(wide(oneFoot, { up: true })).toBeGreaterThan(26 / 85);
    // On a narrow top it still stays on it.
    expect(wide(oneFoot, { up: true, onWide: 0.1 })).toBeCloseTo(0.1);
  });
  it("lies under the whole of who floats, not under its lowest curl", () => {
    // Fizz, tipped over: its lowest curl is far left of its middle.
    const tipped = { left: -38, right: -26, middle: 2, breadth: 45 };
    expect(aside(tipped)).toBeLessThan(-0.3);
    expect(Math.abs(aside(tipped, {}, 4))).toBeLessThan(0.05);
    expect(wide(tipped, {}, 4)).toBeGreaterThan(wide(tipped));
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

  /** Where something lies on the ground beside a body of 20 on two feet, with
   *  a tail out to the left from x = 2, its underside at `under`. */
  const lies = (under: number) =>
    stanceOf(picture([20, 10, 20, 40], [2, under - 5, 20, 5]), SIZE, {
      left: 2,
      top: 10,
      right: 40,
      bottom: 50,
    }).lies;
  it("finds a tail's end on the ground, and nothing on the other side", () => {
    expect(lies(50).left).toBeCloseTo(2, 0);
    expect(lies(50).right).toBeCloseTo(40, 0);
  });
  it("finds less of a tail that is lifted, and none held well up", () => {
    const reach = (under: number) => 20 - lies(under).left;
    // (40 tall: 4 up is a tenth of it, 8 up a fifth.)
    expect(reach(46)).toBeLessThan(reach(50) - 2);
    expect(reach(46)).toBeGreaterThan(2);
    expect(reach(42)).toBeLessThan(1);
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
    expect(shadeLeft(0, 1)).toEqual({ size: 1, dark: 1, core: 1, tail: 1 });
    expect(shadeLeft(0, 0).dark).toBe(0);
  });

  it("is still plain under an Echo", () => {
    expect(shadeLeft(0, ECHO_ALPHA).dark).toBeGreaterThan(0.8);
  });

  it("is wider, softer and paler the higher its figure is, in a hop too", () => {
    const up = [0, 0.05, 0.2, 0.9].map((high) => shadeLeft(high, 1));
    for (const [i, { size, dark, core }] of up.slice(1).entries()) {
      expect(size).toBeGreaterThan(up[i].size);
      expect(core).toBeLessThan(up[i].core);
      expect(dark).toBeLessThan(up[i].dark);
    }
    // (Never gone, and no wider however high.)
    expect(up[3].dark).toBeCloseTo(0.3);
    // A cheer's hop is a third of a figure: plainly paler.
    expect(shadeLeft(0.3, 1).dark).toBeLessThan(0.65);
    expect(shadeLeft(3, 1)).toEqual(up[3]);
  });

  it("lets go of a tail at once as its figure leaves the ground", () => {
    expect(shadeLeft(0.06, 1).tail).toBeCloseTo(0.5);
    expect(shadeLeft(0.12, 1).tail).toBeCloseTo(0);
  });
});
