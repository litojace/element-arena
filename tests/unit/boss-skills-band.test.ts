import { describe, expect, it } from "vitest";
import { drawBand } from "../../apps/client/src/boss-skills/kit/band";

type Corners = [number, number, number, number, number, number];
function pieces(middle: number, wide: number) {
  const drawn: Corners[] = [];
  const g = {
    fillStyle: () => g,
    fillTriangle: (...at: Corners) => drawn.push(at),
  };
  drawBand(g as never, 300, 200, middle, wide, 0x201c4a, 0.7);
  return drawn;
}
const areaOf = ([ax, ay, bx, by, cx, cy]: Corners) =>
  Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2;
const total = (drawn: Corners[]) => drawn.reduce((s, t) => s + areaOf(t), 0);

describe("a see-through ring on the floor", () => {
  it("covers its ring once: no piece lies on another and none is missing", () => {
    for (const [middle, wide] of [
      [60, 44],
      [240, 44],
      [600, 90],
    ]) {
      const ring = 2 * Math.PI * middle * wide,
        cover = total(pieces(middle, wide)) / ring;
      // Straight-sided pieces fall a little short of a round ring; laid over
      // each other they would pass it.
      expect(cover).toBeGreaterThan(0.98);
      expect(cover).toBeLessThanOrEqual(1);
    }
  });
  it("stays between its two edges", () => {
    for (const t of pieces(120, 40))
      for (let i = 0; i < 6; i += 2) {
        const far = Math.hypot(t[i] - 300, t[i + 1] - 200);
        expect(far).toBeGreaterThan(99.9);
        expect(far).toBeLessThan(140.1);
      }
  });
  it("is a full disc while it is too small to have a hole", () => {
    expect(total(pieces(10, 60)) / (Math.PI * 40 ** 2)).toBeGreaterThan(0.98);
  });
});
