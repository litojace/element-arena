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
    expect(right.edge[30]).toBeCloseTo(0.3);
    expect(right.edge[80]).toBeCloseTo(0.15);
    expect(right.foot).toBe(0);
    const left = outlineOf(picture(100, 100, figure), "left");
    expect(left.edge[30]).toBeCloseTo(-0.3);
  });
  it("passes over sparks, thin rings and loose gems, and finds its feet", () => {
    const magic = picture(100, 140, [
      ...figure,
      [88, 80, 92, 84], // a spark at its side
      [0, 118, 100, 121], // a ring of light under it
      [70, 112, 84, 126], // with a gem
    ]);
    const { edge, foot } = outlineOf(magic, "right");
    expect(edge[80]).toBeCloseTo(15 / 140);
    expect(edge[119]).toBeUndefined();
    expect(foot).toBeCloseTo(40 / 140);
  });
});

describe("two who touch", () => {
  const rows = (...edge: (number | undefined)[]) => ({ edge, foot: 0 });
  // Its head juts out over its middle.
  const you = { outline: rows(0.4, 0.4, 0.2, 0.2), height: 0.8, bottom: 0.1 };
  it("meet at the row the fork reaches, not at the head over it", () => {
    // A fork on its lowest row, its head behind it.
    const fawn = {
      outline: rows(undefined, -0.1, -0.1, -0.5),
      height: 0.4,
      bottom: 0.1,
    };
    const met = touching(you, fawn, 0)!;
    expect(met.at).toBeCloseTo(0.2 * 0.8);
    // Its tip stands just there.
    expect(met.aside - 0.5 * 0.4).toBeCloseTo(met.at);
    expect(touching(you, fawn, 0.02)!.aside).toBeCloseTo(met.aside - 0.02);
  });
  it("don't, when what one reaches with passes over the other", () => {
    const high = { outline: rows(-0.5, -0.1), height: 0.4, bottom: 0.9 };
    expect(touching(you, high, 0)).toBeUndefined();
  });
});
