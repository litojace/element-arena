import { describe, expect, it } from "vitest";
import { drawBand } from "../../apps/client/src/boss-skills/kit/band";
import type { Stage } from "../../apps/client/src/boss-skills/kit/stage";

type Corners = [number, number, number, number, number, number];
function pieces(
  middle: number,
  wide: number,
  sees = (_x: number, _y: number, _across: number) => true,
) {
  const drawn: Corners[] = [];
  const g = {
    fillStyle: () => g,
    fillTriangle: (...at: Corners) => drawn.push(at),
  };
  const stage = { fx: { floorSolid: g }, sees } as unknown as Stage;
  drawBand(stage, 300, 200, middle, wide, 0x201c4a, 0.7);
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
  it("draws what is on screen whole, and little of what is not", () => {
    // The screen's right edge cuts the ring in two.
    const edge = 300,
      whole = pieces(400, 48),
      drawn = pieces(400, 48, (x, _y, across) => x < edge + across),
      onScreen = (t: Corners) => Math.min(t[0], t[2], t[4]) < edge;
    expect(drawn.filter(onScreen)).toEqual(whole.filter(onScreen));
    expect(drawn.length).toBeLessThan(whole.length * 0.6);
  });
  it("takes no more pieces than its curve needs", () => {
    // Two triangles a piece; it took 192 at any size past 330 px.
    expect(pieces(400, 48).length).toBeLessThanOrEqual(132);
  });
  it("goes on the pen it is given", () => {
    const drawn = { given: 0, floor: 0 },
      pen = (name: keyof typeof drawn) => {
        const g = { fillStyle: () => g, fillTriangle: () => drawn[name]++ };
        return g;
      };
    drawBand(
      { fx: { floorSolid: pen("floor") }, sees: () => true } as never,
      300,
      200,
      100,
      20,
      0x201c4a,
      1,
      pen("given") as never,
    );
    expect(drawn.floor).toBe(0);
    expect(drawn.given).toBeGreaterThan(0);
  });
  it("is a full disc while it is too small to have a hole", () => {
    expect(total(pieces(10, 60)) / (Math.PI * 40 ** 2)).toBeGreaterThan(0.98);
  });
});
