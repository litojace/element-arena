import { describe, expect, it } from "vitest";
import {
  aboveFloor,
  between,
  faded,
  heldOn,
} from "../../apps/client/src/skins/signature/pens";
import {
  tapered,
  type G,
  type Pt,
} from "../../apps/client/src/skins/signature/shapes";

/** A Graphics that keeps what it was asked to draw. */
function recorder() {
  const shapes: Pt[][] = [],
    alphas: (number | undefined)[] = [],
    ellipses: number[][] = [],
    g = {
      fillStyle: (_: number, alpha?: number) => (alphas.push(alpha), g),
      lineStyle: (_: number, __: number, alpha?: number) => (
        alphas.push(alpha),
        g
      ),
      fillPoints: (pts: Pt[]) => (shapes.push(pts), g),
      strokePoints: (pts: Pt[]) => (shapes.push(pts), g),
      fillEllipse: (...at: number[]) => (ellipses.push(at), g),
    };
  return { g: g as unknown as G, shapes, alphas, ellipses };
}
const box = (y0: number, y1: number): Pt[] => [
  { x: 0, y: y0 },
  { x: 10, y: y0 },
  { x: 10, y: y1 },
  { x: 0, y: y1 },
];

describe("the pens a signature effect comes and goes with", () => {
  it("cuts a sinking thing at the floor and keeps its shape above it", () => {
    const { g, shapes } = recorder();
    aboveFloor(g, 50).fillStyle(1, 1).fillPoints(box(20, 80), true);
    const ys = shapes[0].map((p) => p.y);
    expect(Math.max(...ys)).toBe(50);
    expect(Math.min(...ys)).toBe(20);
  });
  it("draws nothing of what is wholly under the floor", () => {
    const { g, shapes, ellipses } = recorder(),
      pen = aboveFloor(g, 50);
    pen.fillPoints(box(60, 80), true).strokePoints(box(60, 80), true);
    pen.fillEllipse(5, 70, 10, 10);
    expect(shapes).toEqual([]);
    expect(ellipses).toEqual([]);
  });
  it("leaves what stands clear of the floor alone", () => {
    const { g, shapes, ellipses } = recorder(),
      whole = box(10, 40);
    aboveFloor(g, 50).fillPoints(whole, true).fillEllipse(5, 30, 10, 10, 12);
    expect(shapes[0]).toBe(whole);
    expect(ellipses).toEqual([[5, 30, 10, 10, 12]]);
  });
  it("draws only a strip of a thing, with no line along the cuts", () => {
    const { g, shapes, ellipses } = recorder(),
      pen = between(g, 2, 6);
    pen.fillPoints(box(0, 4), true).strokePoints(box(0, 4), true);
    const xs = shapes[0].map((p) => p.x);
    expect([Math.min(...xs), Math.max(...xs)]).toEqual([2, 6]);
    // Its two level edges, each from cut to cut; its upright ones are outside.
    expect(shapes.slice(1)).toEqual([
      [
        { x: 2, y: 0 },
        { x: 6, y: 0 },
      ],
      [
        { x: 6, y: 4 },
        { x: 2, y: 4 },
      ],
    ]);
    pen.fillEllipse(1, 2, 3, 3, 8).fillEllipse(4, 2, 3, 3, 8);
    expect(ellipses).toEqual([[4, 2, 3, 3, 8]]);
  });
  it("fades every fill and line by the same share", () => {
    const { g, alphas } = recorder();
    faded(g, 0.5).fillStyle(1).lineStyle(2, 1, 0.6).fillStyle(1, 0.2);
    expect(alphas).toEqual([0.5, 0.3, 0.1]);
  });
  it("keeps a painted line on what it is painted on, to its corners", () => {
    const { g, shapes, alphas } = recorder(),
      line = [
        { x: 0, y: 0 },
        { x: 30, y: 0 },
      ];
    heldOn(g, (p) => ({ x: Math.min(20, p.x), y: p.y }))
      .lineStyle(8, 1, 0.7)
      .strokePoints(line);
    expect(alphas).toEqual([0.7]);
    expect(Math.max(...shapes[0].map((p) => p.x))).toBe(20);
    expect(Math.max(...shapes[0].map((p) => p.y))).toBe(4);
    // One that stays on it is drawn as it was asked for.
    const short = [line[0], { x: 9, y: 0 }];
    heldOn(g, (p) => p)
      .lineStyle(8, 1, 0.7)
      .strokePoints(short);
    expect(shapes[1]).toBe(short);
  });
  it("runs a tapered line out to a point at both ends", () => {
    const line = Array.from({ length: 11 }, (_, i) => ({ x: i * 10, y: 0 })),
      edge = tapered(line, 6),
      wide = (i: number) => Math.abs(edge[i].y - edge[21 - i].y);
    expect(wide(0)).toBe(0);
    expect(wide(10)).toBe(0);
    expect(wide(5)).toBeCloseTo(6);
  });
});
