// The flat shapes laid as plain triangles: each covers what it says, once.
import { describe, expect, it } from "vitest";
import {
  fillBow,
  fillConvex,
  fillOval,
  fillRun,
} from "../../apps/client/src/boss-skills/kit/plain";

type Corners = [number, number, number, number, number, number];
function areaOf(
  draw: (g: { fillTriangle: (...at: Corners) => never }) => void,
) {
  let area = 0;
  draw({
    fillTriangle: (ax, ay, bx, by, cx, cy) => {
      area += Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2;
      return undefined as never;
    },
  });
  return area;
}
const at = (x: number, y: number) => ({ x, y });

describe("flat shapes of plain triangles", () => {
  it("fills a shape from corner to corner", () => {
    const box = [at(0, 0), at(30, 0), at(30, 20), at(0, 20)];
    expect(areaOf((g) => fillConvex(g, box))).toBeCloseTo(600);
  });
  it("fills an oval nearly whole with a dozen sides", () => {
    const whole = Math.PI * 52 * 23,
      drawn = areaOf((g) => fillOval(g, 5, 9, 104, 46, 12));
    expect(drawn / whole).toBeGreaterThan(0.95);
    expect(drawn / whole).toBeLessThanOrEqual(1);
  });
  it("fills a run between its edges, and one that ends in a point", () => {
    const top = [at(0, 0), at(10, 0), at(20, 0)];
    expect(
      areaOf((g) => fillRun(g, top, [at(0, 8), at(10, 8), at(20, 8)])),
    ).toBeCloseTo(160);
    expect(
      areaOf((g) => fillRun(g, top, [at(0, 8), at(10, 4), at(20, 0)])),
    ).toBeCloseTo(80);
    // Nothing of it yet.
    expect(areaOf((g) => fillRun(g, [], []))).toBe(0);
  });
  it("draws a bow out to a point at each end", () => {
    const reach: number[] = [];
    const drawn = areaOf((g) =>
      fillBow(
        {
          fillTriangle: (...v: Corners) => {
            for (const i of [0, 2, 4]) reach.push(Math.hypot(v[i], v[i + 1]));
            return g.fillTriangle(...v);
          },
        } as never,
        0,
        0,
        50,
        0,
        2,
        6,
        8,
      ),
    );
    expect(Math.max(...reach)).toBeCloseTo(53);
    expect(Math.min(...reach)).toBeCloseTo(47);
    // Two thirds or so of a line as wide all along.
    expect(drawn).toBeGreaterThan(0.5 * 100 * 6);
    expect(drawn).toBeLessThan(0.7 * 100 * 6);
  });
});
