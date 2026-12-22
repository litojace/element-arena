import { describe, expect, it } from "vitest";
import {
  ROOM,
  layOutStills,
} from "../../apps/client/src/story/comic/still-sheet";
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
    expect(roomOf({ who: "inkpurr" }).right).toBeGreaterThan(ROOM.right);
    expect(roomOf({ who: "inkpurrCopy" })).toEqual(ROOM);
    expect(roomOf({ who: "duskveil" })).toEqual(ROOM);
  });
});
