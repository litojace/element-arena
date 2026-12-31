import { describe, expect, it } from "vitest";
import { packed, type Box } from "../../apps/client/src/animation/fade-boxes";

/** Figures' places on the sheet they fade on (animation/fade-sheet.ts). */
const box = (width: number, height: number): Box => ({
  root: { width, height },
  x: 10,
  y: 20,
  width,
  height,
});
const SHEET = { width: 800, height: 200 };

describe("the sheet fading figures share", () => {
  it("gives every figure a place of its own, inside the sheet", () => {
    const boxes = [
        box(200, 90),
        box(300, 100),
        box(250, 80),
        box(260, 70),
        box(120, 100),
      ],
      places = [...packed(boxes, SHEET).values()];
    expect(places).toHaveLength(boxes.length);
    for (const [i, a] of places.entries()) {
      expect(a.atX + a.width).toBeLessThanOrEqual(SHEET.width);
      expect(a.atY + a.height).toBeLessThanOrEqual(SHEET.height);
      for (const b of places.slice(i + 1))
        expect(
          a.atX + a.width <= b.atX ||
            b.atX + b.width <= a.atX ||
            a.atY + a.height <= b.atY ||
            b.atY + b.height <= a.atY,
          "two figures don't share a pixel",
        ).toBe(true);
    }
  });

  it("leaves out only the figure there is no room for", () => {
    const tall = box(100, 201),
      wide = box(801, 20),
      fits = box(100, 100),
      places = packed([tall, wide, fits], SHEET);
    expect([...places.keys()]).toEqual([fits.root]);
  });

  it("keeps where the figure stands on the screen", () => {
    const one = box(50, 60);
    expect(packed([one], SHEET).get(one.root)).toEqual({
      x: 10,
      y: 20,
      width: 50,
      height: 60,
      atX: 0,
      atY: 0,
    });
  });
});
