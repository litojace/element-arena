import { describe, expect, it } from "vitest";
import { aboveFloor, faded } from "../../apps/client/src/skins/signature/pens";
import type { G, Pt } from "../../apps/client/src/skins/signature/shapes";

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
  it("fades every fill and line by the same share", () => {
    const { g, alphas } = recorder();
    faded(g, 0.5).fillStyle(1).lineStyle(2, 1, 0.6).fillStyle(1, 0.2);
    expect(alphas).toEqual([0.5, 0.3, 0.1]);
  });
});
