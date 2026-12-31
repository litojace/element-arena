import { describe, expect, it } from "vitest";
import { TABLE } from "../../scripts/series/props/furniture";
import {
  shadeOnTable,
  standsOnTop,
} from "../../scripts/series/props/table-top";

/** What was asked of a canvas, in order. */
function drawnBy(isOn: boolean) {
  const asked: string[] = [],
    note = (name: string) => () => void asked.push(name),
    c = Object.fromEntries(
      ["save", "restore", "beginPath", "ellipse", "clip"].map((name) => [
        name,
        note(name),
      ]),
    ) as unknown as CanvasRenderingContext2D;
  shadeOnTable(c, isOn, note("shade"));
  return asked;
}

describe("a shade on the Treehouse's table", () => {
  it("is cut by the table's rim before it is laid", () => {
    expect(drawnBy(true)).toEqual([
      "save",
      "beginPath",
      "ellipse",
      "clip",
      "shade",
      "restore",
    ]);
  });
  it("is whole on the floor", () => {
    expect(drawnBy(false)).toEqual(["save", "shade", "restore"]);
  });
  it("knows feet on the table from feet on the floor before it", () => {
    expect(standsOnTop({ x: TABLE.x + 20, y: TABLE.top + 5 })).toBe(true);
    expect(standsOnTop({ x: TABLE.x, y: TABLE.foot })).toBe(false);
  });
});
