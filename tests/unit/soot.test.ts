import { describe, expect, it } from "vitest";
import { hash } from "../../apps/client/src/fx-kits";
import { onRing, type Pt } from "../../apps/client/src/ultimate-fx/solids";
import { sootOf } from "../../apps/client/src/ultimate-fx/soot";

const ALPHAS = [0.1, 0.12, 0.14, 0.17, 0.19, 0.21, 0.23];
/** Torn patches lying on each other, each smaller than the last. */
const layersOf = (seed: number) =>
  ALPHAS.map((_, layer) =>
    Array.from({ length: 16 }, (_, i) =>
      onRing(
        0,
        0,
        (1.2 - 0.14 * layer) * (0.6 + 0.6 * hash(seed + layer * 31 + i * 3.7)),
        (i / 16) * Math.PI * 2,
      ),
    ),
  );
const area = (points: Pt[]) =>
  Math.abs(
    points.reduce((sum, p, i) => {
      const q = points[(i + 1) % points.length];
      return sum + p.x * q.y - q.x * p.y;
    }, 0) / 2,
  );
const inside = ({ x, y }: Pt, points: Pt[]) =>
  points.reduce((is, p, i) => {
    const q = points[(i + 1) % points.length];
    return p.y > y !== q.y > y &&
      x < p.x + ((q.x - p.x) * (y - p.y)) / (q.y - p.y)
      ? !is
      : is;
  }, false);

describe("soot in one skin", () => {
  it.each([1, 7, 23, 104])("lies where its layers did (%d)", (seed) => {
    const layers = layersOf(seed),
      [outer, , middle] = sootOf(layers, ALPHAS);
    outer.points.forEach((p, i) => {
      const just = (k: number) => ({ x: p.x * k, y: p.y * k }),
        m = middle.points[i];
      // Its edge is the furthest of theirs, its middle where all of them lie.
      expect(layers.some((l) => inside(just(0.999), l))).toBe(true);
      expect(layers.some((l) => inside(just(1.001), l))).toBe(false);
      expect(
        layers.every((l) => inside({ x: m.x * 0.999, y: m.y * 0.999 }, l)),
      ).toBe(true);
    });
  });

  it("is as dark as one of them at its edge and as all in its middle", () => {
    const [outer, half, middle] = sootOf(layersOf(3), ALPHAS);
    expect(outer.alpha).toBeCloseTo(ALPHAS[0]);
    expect(middle.alpha).toBeCloseTo(
      1 - ALPHAS.reduce((clear, a) => clear * (1 - a), 1),
    );
    expect(half.alpha).toBeGreaterThan(outer.alpha);
    expect(half.alpha).toBeLessThan(middle.alpha);
  });

  it("paints less than half of what the layers did", () => {
    const layers = layersOf(11),
      painted = area(sootOf(layers, ALPHAS)[0].points);
    expect(painted).toBeLessThan(
      layers.reduce((sum, l) => sum + area(l), 0) / 2,
    );
  });
});
