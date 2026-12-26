import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  BandShape,
  fillBetween,
  fillQuad,
} from "../../apps/client/src/graphics-list/band-shape";
import { CommandList } from "../../apps/client/src/graphics-list/command-list";
import { commandDrawer } from "../../apps/client/src/graphics-list/draw-commands";
import { setStillCutter } from "../../apps/client/src/graphics-list/stills";
import { TransformMatrix, phaserLib, pipeline } from "./phaser-pipeline";

const draw = commandDrawer(phaserLib);
beforeAll(() => setStillCutter(phaserLib, draw));
afterAll(() => setStillCutter(phaserLib));

/** A band that bends and swells: a path round it is not convex. */
const band = new BandShape();
const upper: { x: number; y: number }[] = [],
  lower: { x: number; y: number }[] = [];
for (let i = 0; i < 9; i++) {
  const mid = 20 * Math.sin(i * 0.7),
    half = 3 + 2 * Math.sin(i * 1.3);
  upper.push({ x: i * 12, y: mid - half });
  lower.push({ x: i * 12 + 2, y: mid + half });
  band.add(i * 12, mid - half, i * 12 + 2, mid + half);
}
const layer = (type: number) =>
  ({
    commandBuffer: [] as number[],
    scene: { sys: { game: { renderer: { type } } } },
    fillPoints: vi.fn(),
  }) as any;
/** The floor a list's triangles cover, in the layer's own units. */
function covered(list: number[]) {
  const { p, flushed } = pipeline();
  draw(list, p, new TransformMatrix(2, 0, 0, 2, 30, 40), 1);
  p.flush();
  let sum = 0;
  for (const { vertices } of flushed) {
    const at = new Float32Array(Uint32Array.from(vertices).buffer);
    for (let i = 0; i < at.length; i += 21)
      sum += Math.abs(
        (at[i + 7] - at[i]) * (at[i + 15] - at[i + 1]) -
          (at[i + 14] - at[i]) * (at[i + 8] - at[i + 1]),
      );
  }
  return sum / 2 / 4;
}

it("covers what a path round the same points covers", () => {
  const g = layer(2);
  band.fill(g, 5, -3);
  expect(g.fillPoints).not.toHaveBeenCalled();
  const path = [...upper, ...[...lower].reverse()].flatMap((p, i) => [
    i ? 4 : 5,
    p.x,
    p.y,
  ]);
  expect(covered(g.commandBuffer)).toBeCloseTo(covered([1, ...path, 2, 8]), 1);
});

it("is a path where Phaser's own renderer reads the list", () => {
  const g = layer(1);
  band.fill(g, 5, -3);
  expect(g.commandBuffer).toEqual([]);
  expect(g.fillPoints).toHaveBeenCalledWith(
    [...upper, ...[...lower].reverse()].map((p) => ({
      x: p.x + 5,
      y: p.y - 3,
    })),
    true,
  );
});

it("starts over, and takes as many stations as it is given", () => {
  const long = new BandShape(),
    g = layer(2);
  for (const stations of [100, 40]) {
    long.begin();
    for (let i = 0; i < stations; i++) long.add(i, 0, i, 4);
    g.commandBuffer.length = 0;
    long.fill(g);
    expect(long.stations).toBe(stations);
    expect(covered(g.commandBuffer)).toBeCloseTo((stations - 1) * 4, 2);
  }
  long.begin().add(0, 0, 0, 4);
  g.commandBuffer.length = 0;
  long.fill(g);
  expect(g.commandBuffer, "one station is no shape").toEqual([]);
});

describe("fillQuad", () => {
  const corners = [0, 0, 30, 4, 34, 22, -3, 18] as const,
    [x0, y0, x1, y1, x2, y2, x3, y3] = corners;
  /** Where the triangles of a list lie, corner by corner. */
  const places = (list: number[]) => {
    const { p, flushed } = pipeline();
    draw(list, p, new TransformMatrix(2, 0, 0, 2, 30, 40), 1);
    p.flush();
    return flushed.flatMap(({ vertices }) => {
      const at = new Float32Array(Uint32Array.from(vertices).buffer);
      return Array.from({ length: at.length / 7 }, (_, i) => [
        at[i * 7],
        at[i * 7 + 1],
      ]);
    });
  };

  it("is the two triangles from its first corner to its third", () => {
    const g = layer(2);
    fillQuad(g, ...corners);
    expect(places(g.commandBuffer)).toEqual(
      places([10, x0, y0, x1, y1, x2, y2, 10, x0, y0, x2, y2, x3, y3]),
    );
  });

  it("keeps all four corners in the list a battle's layer writes over", () => {
    const g = layer(2),
      kept = new CommandList();
    // What was in its place before, a frame ago.
    for (let i = 0; i < 40; i++) kept.push(-999);
    kept.length = 0;
    fillQuad(Object.assign(g, { commandBuffer: kept }), ...corners);
    const plain = layer(2);
    fillQuad(plain, ...corners);
    expect([...kept]).toEqual(plain.commandBuffer);
  });

  it("is two triangles where Phaser's own renderer reads the list", () => {
    const g = layer(1);
    g.fillTriangle = vi.fn(() => g);
    fillQuad(g, ...corners);
    expect(g.commandBuffer).toEqual([]);
    expect(g.fillTriangle.mock.calls).toEqual([
      [x0, y0, x1, y1, x2, y2],
      [x0, y0, x2, y2, x3, y3],
    ]);
  });
});

describe("the strip between two edges", () => {
  const back = [...lower].reverse();
  it("covers what a path out along one and back along the other covers", () => {
    const g = layer(2);
    fillBetween(g, upper, lower, 4);
    expect(g.fillPoints).not.toHaveBeenCalled();
    const path = [...upper, ...back].flatMap((p, i) => [
      i ? 4 : 5,
      p.x,
      p.y + 4,
    ]);
    expect(covered(g.commandBuffer)).toBeCloseTo(
      covered([1, ...path, 2, 8]),
      1,
    );
  });
  it("is that path where Phaser's own renderer reads the list", () => {
    const g = layer(1);
    fillBetween(g, upper, lower);
    expect(g.commandBuffer).toEqual([]);
    expect(g.fillPoints).toHaveBeenCalledWith([...upper, ...back], true);
  });
  it("says so when its edges don't pair up", () => {
    expect(() => fillBetween(layer(2), upper, lower.slice(1))).toThrow(
      "edges of 9 and 8 points don't pair up",
    );
  });
});
