import { describe, expect, it } from "vitest";
import {
  roundAll,
  shadowOf,
  type Flying,
} from "../../scripts/series/props/flying-shadow";
import { FRONT, seenBox } from "../../scripts/series/props/box-view";
import { BOX } from "../../scripts/series/props/box-size";

const box = (turned: Partial<Flying> = {}): Flying => ({
  ...{ x: 0, y: 0, tip: 0, turn: 0, view: FRONT },
  ...turned,
});
const widthOf = (flying: Flying) => {
  const across = shadowOf(flying, FRONT).map(([x]) => x);
  return Math.max(...across) - Math.min(...across);
};

describe("the shadow of the box in the air", () => {
  it("is its foot's own shape when it hangs level", () => {
    const foot = seenBox(FRONT),
      corners = [-1, 1].flatMap((across) =>
        [-1, 1].map((away) =>
          foot.at([across * BOX.half, 0, (away * BOX.deep) / 2]),
        ),
      );
    const shadow = shadowOf(box(), FRONT);
    expect(shadow).toHaveLength(4);
    for (const [x, y] of corners)
      expect(shadow.some(([a, b]) => Math.hypot(a - x, b - y) < 1e-6)).toBe(
        true,
      );
  });
  it("turns with it: on its corner it is wider than on its foot or side", () => {
    const [foot, corner, side] = [0, Math.PI / 4, Math.PI / 2].map((turn) =>
      widthOf(box({ turn })),
    );
    expect(corner).toBeGreaterThan(foot * 1.05);
    expect(corner).toBeGreaterThan(side * 1.05);
  });
  it("never jumps while it turns", () => {
    const widths = Array.from({ length: 180 }, (_, i) =>
      widthOf(box({ turn: (i * Math.PI) / 90 })),
    );
    widths.slice(1).forEach((wide, i) => {
      expect(Math.abs(wide - widths[i])).toBeLessThan(4);
    });
  });
  it("goes round the outermost points only", () => {
    expect(
      roundAll([
        [0, 0],
        [4, 0],
        [4, 4],
        [0, 4],
        [2, 2],
      ]),
    ).toHaveLength(4);
  });
});
