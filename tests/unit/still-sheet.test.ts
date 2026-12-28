import { describe, expect, it } from "vitest";
import {
  MAX_SHEET_PIXELS,
  ROOM,
  layOutStills,
  splitSheets,
} from "../../apps/client/src/story/comic/still-sheet";
import { MAX_ZOOM } from "../../apps/client/src/story/comic/comic-actors";
import { roomOf } from "../../apps/client/src/story/comic/cast";

const box = (c: {
  x: number;
  y: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
}) => ({
  x0: c.x,
  y0: c.y,
  x1: c.x + c.left + c.right,
  y1: c.y + c.top + c.bottom,
});

describe("the sheet a comic's stills are painted on", () => {
  it("gives every figure a cell no other reaches into, inside the sheet", () => {
    const wide = { ...ROOM, right: 230, bottom: 130 };
    const { cells, width, height } = layOutStills([
      ROOM,
      wide,
      ROOM,
      ROOM,
      ROOM,
      wide,
      wide,
    ]);
    const boxes = cells.map(box);
    boxes.forEach((a, i) => {
      expect(a.x1).toBeLessThanOrEqual(width);
      expect(a.y1).toBeLessThanOrEqual(height);
      for (const b of boxes.slice(i + 1))
        expect(
          a.x1 <= b.x0 || b.x1 <= a.x0 || a.y1 <= b.y0 || b.y1 <= a.y0,
        ).toBe(true);
    });
  });
  it("holds the shadow a lantern gives Inkpurr, and a copy has none", () => {
    // (Its shadow lay in Duskveil's picture beside it: Duskveil floated.)
    const [real, copy] = [
      roomOf({ who: "inkpurr" }),
      roomOf({ who: "inkpurrCopy" }),
    ];
    expect(real.right).toBeGreaterThan(copy.right);
    expect(real.bottom).toBeGreaterThan(copy.bottom);
    // Room for the tail, whichever side it is on, and none for a shadow.
    expect(copy.right).toBe(copy.left);
    expect(copy.bottom).toBe(ROOM.bottom);
    expect(roomOf({ who: "duskveil" })).toEqual(ROOM);
  });

  it("splits a comic's stills so no sheet passes an iPhone's canvas", () => {
    const pixels = (n: number) => {
      const { width, height } = layOutStills(Array(n).fill(ROOM));
      return width * height * MAX_ZOOM ** 2;
    };
    // (A good while has nine poses: one sheet of them drew nothing on iOS.)
    expect(pixels(8)).toBeLessThanOrEqual(MAX_SHEET_PIXELS);
    expect(pixels(9)).toBeGreaterThan(MAX_SHEET_PIXELS);
    for (const n of [0, 1, 8, 9, 30]) {
      const poses = Array.from({ length: n }, (_, i) => i);
      const sheets = splitSheets(poses, () => ROOM, MAX_ZOOM);
      expect(sheets.flat()).toEqual(poses);
      for (const sheet of sheets)
        expect(pixels(sheet.length)).toBeLessThanOrEqual(MAX_SHEET_PIXELS);
    }
  });
});
