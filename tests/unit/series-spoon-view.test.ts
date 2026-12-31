import { describe, expect, it } from "vitest";
import measured from "../../scripts/series/spoon-3d/blender-views.json";
import { OUTSIDE, sliceAt } from "../../scripts/series/props/spoon-form";
import {
  spoonShapes,
  type Point,
  type Shape,
} from "../../scripts/series/props/spoon-shapes";
import {
  GRIP_HIGH,
  LEANS,
  lyingView,
} from "../../scripts/series/props/spoon-at-rest";
import { seenIn } from "../../scripts/series/props/spoon-view";
import { lies } from "../../scripts/series/renders/spoon/spoon.json";

const isIn = (piece: readonly Point[], [x, y]: Point) =>
  piece.reduce((inside, [ax, ay], i) => {
    const [bx, by] = piece[(i + 1) % piece.length];
    return ay > y !== by > y && x < ax + ((bx - ax) * (y - ay)) / (by - ay)
      ? !inside
      : inside;
  }, false);
const isInside = (shape: Shape, at: Point) =>
  shape.some((piece) => isIn(piece, at));

describe("the wooden spoon from any side", () => {
  it.each(measured.map((it) => [it.label, it] as const))(
    "shows its wood and its hollow where Blender sees them: %s",
    (_, { view, from, rows }) => {
      const { outline, hollow } = spoonShapes(view),
        wrong: string[] = [];
      rows.forEach((row, i) =>
        [...row].forEach((blender, j) => {
          if (blender === "?") return;
          const at: Point = [from[0] + j, from[1] + i],
            ours = !isInside(outline, at)
              ? "."
              : hollow && isIn(hollow.edge, at)
                ? "h"
                : "b";
          if (ours !== blender) wrong.push(`${at}: ${ours}, not ${blender}`);
        }),
      );
      expect(wrong).toEqual([]);
    },
  );
  it("is as long and as thick in the paw as the film's first one", () => {
    const along = OUTSIDE.spots.flat().map(([at]) => at);
    expect(Math.min(...along)).toBeCloseTo(-6.45, 1);
    expect(Math.max(...along)).toBeCloseTo(40, 1);
    expect(sliceAt(0).wide).toBeCloseTo(1.66, 0);
  });
  it("lies on the two points Blender found", () => {
    expect(LEANS).toBe(lies.turned);
    const see = seenIn(lyingView(0, 1)),
      under = (from: number, to: number) =>
        Math.max(
          ...OUTSIDE.spots
            .flat()
            .filter(([at]) => at > from && at < to)
            .map((spot) => see(spot)[1]),
        );
    expect(under(-7, 0)).toBeCloseTo(GRIP_HIGH, 1);
    expect(under(20, 40)).toBeCloseTo(GRIP_HIGH, 1);
    expect(GRIP_HIGH - under(10, 16)).toBeGreaterThan(1.5);
  });
  it("lies with its open side up and its bowl's end a little higher", () => {
    for (const to of [1, -1] as const) {
      const see = seenIn(lyingView(10, to)),
        [x, y] = see([30, 0, 0]);
      expect(Math.sign(x)).toBe(to);
      expect((Math.atan2(-y, Math.abs(x)) * 180) / Math.PI).toBeCloseTo(LEANS);
      const [, up, near] = see([0, 0, 1]);
      expect(up).toBeLessThan(-0.95);
      expect(near).toBeCloseTo(Math.sin((10 * Math.PI) / 180));
    }
  });
});
