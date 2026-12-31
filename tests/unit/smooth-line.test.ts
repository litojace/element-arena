import { afterAll, beforeAll, expect, it } from "vitest";
import { COMMAND } from "../../apps/client/src/graphics-list/commands";
import { commandDrawer } from "../../apps/client/src/graphics-list/draw-commands";
import { SmoothLine } from "../../apps/client/src/graphics-list/smooth-line";
import { setStillCutter } from "../../apps/client/src/graphics-list/stills";
import { phaserLib } from "./phaser-pipeline";

beforeAll(() => setStillCutter(phaserLib, commandDrawer(phaserLib)));
afterAll(() => setStillCutter(phaserLib));

/** The band `points` are drawn as: the two edges at each. */
function bandOf(points: number[][], width: number, closed = false) {
  const g = {
      commandBuffer: [] as number[],
      scene: { sys: { game: { renderer: { type: 2 } } } },
    } as any,
    line = new SmoothLine();
  for (const [x, y] of points) line.add(x, y);
  line.fill(g, width, closed);
  const [command, stations, ...at] = g.commandBuffer as number[];
  expect(command).toBe(COMMAND.FILL_BAND);
  expect(stations).toBe(points.length + (closed ? 1 : 0));
  return Array.from({ length: stations }, (_, i) => at.slice(i * 4, i * 4 + 4));
}
/** How far (x, y) is from the endless line through `a` and `b`. */
const offLine = (x: number, y: number, a: number[], b: number[]) =>
  Math.abs((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) /
  Math.hypot(b[0] - a[0], b[1] - a[1]);

const bend = Array.from({ length: 9 }, (_, i) => [
  i * 10,
  18 * Math.cos((i / 8) * Math.PI * 2),
]);

it("is as wide as asked along every stretch", () => {
  const edges = bandOf(bend, 3);
  for (let i = 0; i + 1 < bend.length; i++)
    for (const [x0, y0, x1, y1] of [edges[i], edges[i + 1]]) {
      expect(offLine(x0, y0, bend[i], bend[i + 1])).toBeCloseTo(1.5);
      expect(offLine(x1, y1, bend[i], bend[i + 1])).toBeCloseTo(1.5);
    }
});

it("cuts a hairpin off instead of shooting out", () => {
  const edges = bandOf(
    [
      [0, 0],
      [30, 0],
      [0, 1],
    ],
    4,
  );
  expect(Math.hypot(edges[1][0] - 30, edges[1][1])).toBeLessThanOrEqual(3.21);
});

it("goes on past two points in one place", () => {
  const edges = bandOf(
    [
      [0, 0],
      [10, 0],
      [10, 0],
      [20, 0],
    ],
    2,
  );
  for (const [, y0, , y1] of edges) {
    expect(y0).toBeCloseTo(-1);
    expect(y1).toBeCloseTo(1);
  }
});

it("starts over, however long the line before", () => {
  const g = {
      commandBuffer: [] as number[],
      scene: { sys: { game: { renderer: { type: 2 } } } },
    } as any,
    line = new SmoothLine();
  for (let i = 0; i < 90; i++) line.add(i, 0);
  line.begin();
  line.add(0, 0);
  line.add(5, 0);
  line.fill(g, 2);
  expect(g.commandBuffer).toEqual([
    COMMAND.FILL_BAND,
    2,
    0,
    -1,
    0,
    1,
    5,
    -1,
    5,
    1,
  ]);
});

it("comes back to its start with no gap, as wide there as anywhere", () => {
  const square = [
    [0, 0],
    [20, 0],
    [20, 10],
    [0, 10],
  ];
  const edges = bandOf(square, 2, true);
  expect(edges).toHaveLength(square.length + 1);
  expect(edges[4]).toEqual(edges[0]);
  square.forEach((point, i) => {
    const next = square[(i + 1) % square.length];
    for (const [x0, y0, x1, y1] of [edges[i], edges[i + 1]]) {
      expect(offLine(x0, y0, point, next)).toBeCloseTo(1);
      expect(offLine(x1, y1, point, next)).toBeCloseTo(1);
    }
  });
});
