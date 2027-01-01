import { describe, expect, it } from "vitest";
import {
  outlineOf,
  touching,
} from "../../apps/client/src/story/comic/comic-touch";

/** A picture, solid inside each box [left, top, right, bottom]. */
function picture(
  width: number,
  height: number,
  boxes: [number, number, number, number][],
) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (const [l, t, r, b] of boxes)
    for (let y = t; y < b; y++)
      for (let x = l; x < r; x++) data[(y * width + x) * 4 + 3] = 255;
  return { width, height, data } as ImageData;
}

describe("a painted figure's outline", () => {
  // A head wider than the body under it, 100 px tall.
  const figure: [number, number, number, number][] = [
    [20, 0, 80, 60],
    [35, 60, 65, 100],
  ];
  it("is its body's edge on each row, right or left of its middle", () => {
    const right = outlineOf(picture(100, 100, figure), "right");
    expect(right[30]).toBeCloseTo(0.3);
    expect(right[80]).toBeCloseTo(0.15);
    const left = outlineOf(picture(100, 100, figure), "left");
    expect(left[30]).toBeCloseTo(-0.3);
  });
  it("passes over sparks, thin rings and loose gems", () => {
    const magic = picture(100, 100, [
      ...figure,
      [88, 80, 92, 84], // a spark at its side
      [66, 88, 100, 91], // a ring of light
      [84, 60, 98, 74], // and a gem
    ]);
    const edge = outlineOf(magic, "right");
    expect(edge[66]).toBeCloseTo(0.15);
    expect(edge[80]).toBeCloseTo(0.15);
    expect(edge[89]).toBeCloseTo(0.15);
  });
  it("takes in what it holds when it is met by that, and still no spark", () => {
    const armed = picture(100, 100, [
      ...figure,
      [84, 66, 97, 70], // a spear's tip, apart from the paw that holds it
      [90, 90, 93, 93], // a spark
    ]);
    const edge = outlineOf(armed, "right", { thick: 1, pieces: 0.002 });
    expect(edge[68]).toBeCloseTo(0.47);
    expect(edge[91]).toBeCloseTo(0.15);
    expect(outlineOf(armed, "right")[68]).toBeCloseTo(0.15);
  });
});

describe("two who touch", () => {
  // Its head juts out over its middle.
  const you = { outline: [0.4, 0.4, 0.2, 0.2], height: 0.8, bottom: 0.1 };
  // Buds on its top row, its brow under them, its body behind.
  const fawn = { outline: [-0.6, -0.5, -0.1, -0.1], height: 0.4, bottom: 0.1 };
  const brow = [0.5, 0.75];
  it("meet at the brow, whatever stands out over it", () => {
    const met = touching(you, fawn, { deep: 0, reach: brow })!;
    expect(met.at).toBeCloseTo(0.2 * 0.8);
    // Its brow stands just there.
    expect(met.aside - 0.5 * 0.4).toBeCloseTo(met.at);
    expect(touching(you, fawn, { deep: 0.02, reach: brow })!.aside).toBeCloseTo(
      met.aside - 0.02,
    );
  });
  it("don't, when that part of the one passes the other by", () => {
    const high = { ...fawn, bottom: 0.9 };
    expect(touching(you, high, { deep: 0, reach: brow })).toBeUndefined();
  });
});
