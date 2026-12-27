import { describe, expect, it } from "vitest";
import { paintedPart } from "../../apps/client/src/art/painted-part";

/** A picture with these pixels painted, however faintly. */
function picture(width: number, height: number, at: [number, number][]) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (const [x, y] of at) data[(y * width + x) * 4 + 3] = 1;
  return data;
}

describe("the painted part of a picture", () => {
  it("is nothing when all of it is clear", () => {
    expect(paintedPart(picture(6, 4, []), 6)).toBeNull();
  });
  it("holds every painted pixel and no empty edge", () => {
    const data = picture(9, 7, [
      [4, 1],
      [2, 3],
      [7, 5],
    ]);
    expect(paintedPart(data, 9)).toEqual({ x: 2, y: 1, w: 6, h: 5 });
  });
  it("reaches the picture's own corners", () => {
    const data = picture(5, 3, [
      [0, 0],
      [4, 2],
    ]);
    expect(paintedPart(data, 5)).toEqual({ x: 0, y: 0, w: 5, h: 3 });
    expect(paintedPart(picture(5, 3, [[3, 1]]), 5)).toEqual({
      x: 3,
      y: 1,
      w: 1,
      h: 1,
    });
  });
  it("leaves out what is as faint as it is told, a glow round a thing", () => {
    const data = picture(5, 3, [
      [0, 0],
      [4, 2],
    ]);
    data[(1 * 5 + 2) * 4 + 3] = 200;
    expect(paintedPart(data, 5, 90)).toEqual({ x: 2, y: 1, w: 1, h: 1 });
  });
});
