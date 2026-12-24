import { describe, expect, it, vi } from "vitest";
import { lightPool } from "../../apps/client/src/fx-bits/light-pool";
import type { G } from "../../apps/client/src/fx-kits";
import { BandShape } from "../../apps/client/src/graphics-list/band-shape";
import { SQ, type Pt } from "../../apps/client/src/ultimate-fx/solids";

/**
 * A pool of light looks as ellipses laid one on the other do, painted once.
 * On a screen it is 1 or 2 levels of 255 from them: each layer laid down is
 * rounded, and there is one now in place of three. Nobody sees that.
 */
const AT = { x: 400, y: 300 },
  STEPS = [
    { r: 330, alpha: 0.045 },
    { r: 218, alpha: 0.045 },
    { r: 112, alpha: 0.06 },
  ];
const cross = (a: Pt, b: Pt, p: Pt) =>
  (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
const holds = (outline: Pt[], p: Pt) => {
  const sides = outline.map((a, i) =>
    Math.sign(cross(a, outline[(i + 1) % outline.length], p)),
  );
  return sides.every((s) => s > 0) || sides.every((s) => s < 0);
};
const areaOf = ([a, b, c]: Pt[]) => Math.abs(cross(a, b, c)) / 2;

/** Every triangle the pool paints, and how strong. */
function painted() {
  const all: { corners: Pt[]; alpha: number }[] = [];
  let alpha = 0;
  const g = {
    fillStyle: (_color: number, a: number) => void (alpha = a),
    fillTriangle: (...n: number[]) =>
      all.push({
        alpha,
        corners: [0, 2, 4].map((i) => ({ x: n[i], y: n[i + 1] })),
      }),
  } as unknown as G;
  const fill = vi
    .spyOn(BandShape.prototype, "fill")
    .mockImplementation(function (this: BandShape) {
      const line = this.outline(),
        last = line.length - 1;
      for (let i = 0; i + 1 < this.stations; i++) {
        const [a, b, c, d] = [
          line[i],
          line[last - i],
          line[last - i - 1],
          line[i + 1],
        ];
        all.push({ alpha, corners: [a, b, c] }, { alpha, corners: [a, c, d] });
      }
    });
  lightPool(g, AT.x, AT.y, 0x45b9c3, STEPS);
  fill.mockRestore();
  return all;
}
/** The rounds it stands for, with as many corners as it has. */
const rounds = STEPS.map(({ r, alpha }) => ({
  alpha,
  corners: Array.from({ length: 32 }, (_, i) => ({
    x: AT.x + r * Math.cos((i / 32) * Math.PI * 2),
    y: AT.y + r * SQ * Math.sin((i / 32) * Math.PI * 2),
  })),
}));
const strengthAt = (shapes: ReturnType<typeof painted>, p: Pt) =>
  1 -
  shapes
    .filter(({ corners }) => holds(corners, p))
    .reduce((through, { alpha }) => through * (1 - alpha), 1);

describe("lightPool", () => {
  it("is as strong everywhere as the ellipses it stands for", () => {
    const shapes = painted();
    for (let x = 50.3; x < 750; x += 13.7)
      for (let y = 10.1; y < 590; y += 11.3)
        expect(strengthAt(shapes, { x, y })).toBeCloseTo(
          strengthAt(rounds, { x, y }),
          6,
        );
  });

  it("paints each spot about once", () => {
    const area = painted().reduce((sum, t) => sum + areaOf(t.corners), 0);
    expect(area).toBeLessThan(Math.PI * 330 * 330 * SQ * 1.03);
  });
});
