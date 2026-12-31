// A comic sizes and stands a figure by its body, not by its picture
// (story/comic/figure-box.ts): a mote under a skin's feet held the fighter
// up in the air, and a glint over its head made it small (22 Dec).
import { describe, expect, it } from "vitest";
import { figureBox } from "../../apps/client/src/story/comic/figure-box";

const SIZE = 40;
/** A picture of rectangles: left, top, width, height and how opaque. */
function picture(...rects: [number, number, number, number, number?][]) {
  const data = new Uint8ClampedArray(SIZE * SIZE * 4);
  for (const [left, top, w, h, alpha = 255] of rects)
    for (let y = top; y < top + h; y++)
      for (let x = left; x < left + w; x++)
        data[(y * SIZE + x) * 4 + 3] = alpha;
  return data;
}
const BODY: [number, number, number, number] = [12, 10, 16, 20];
const BODY_BOX = { left: 12, top: 10, right: 28, bottom: 30 };

describe("a comic figure's box", () => {
  it("is the body's, whatever sparks fly round it", () => {
    const sparks = picture(BODY, [20, 36, 2, 2], [3, 1, 3, 3], [36, 20, 1, 1]);
    expect(figureBox(sparks, SIZE)).toEqual(BODY_BOX);
  });
  it("leaves out a soft glow, even one that touches the body", () => {
    expect(figureBox(picture([4, 4, 32, 34, 60], BODY), SIZE)).toEqual(
      BODY_BOX,
    );
  });
  it("takes in a thing it holds apart from the body", () => {
    expect(figureBox(picture(BODY, [32, 6, 5, 6]), SIZE)).toEqual({
      left: 12,
      top: 6,
      right: 37,
      bottom: 30,
    });
  });
  it("measures a body up against the picture's edges", () => {
    expect(figureBox(picture([0, 0, SIZE, SIZE]), SIZE)).toEqual({
      left: 0,
      top: 0,
      right: SIZE,
      bottom: SIZE,
    });
  });
  it("knows two arms that join further down for one piece", () => {
    // Each arm alone is under a twenty-fifth of the block beside them; the
    // three together are the figure's.
    const box = figureBox(
      picture([0, 0, 25, 40], [30, 2, 1, 30], [36, 2, 1, 30], [30, 32, 7, 1]),
      SIZE,
    );
    expect(box).toEqual({ left: 0, top: 0, right: 37, bottom: 40 });
  });
  it("finds nothing in a picture with nothing solid", () => {
    expect(figureBox(picture([4, 4, 10, 10, 90]), SIZE)).toBeUndefined();
  });
});
