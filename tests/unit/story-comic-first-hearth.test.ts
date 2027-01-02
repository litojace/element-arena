import { describe, expect, it } from "vitest";
import { CHAPTER_6_SQUARE } from "../../apps/client/src/story/comic/chapters/chapter-6-square";

/**
 * Nobody hides the first hearth as it catches (ch6.square/first-hearth): on a
 * wide phone Auntie Ladle's head was drawn right over its fire.
 */
const panel = CHAPTER_6_SQUARE.pages.find(({ id }) => id === "first-hearth")!
  .panels[0]!;
/** The open door's right side on the 3600 x 900 backdrop (hearthhollow-mid). */
const DOOR = 1160;
/** Panel width over height: desktop, 667x375, 852x393 and the widest. */
const SHAPES = [2.5, 2.56, 3.1, 3.27];
/** Auntie Ladle in profile: her width over her height. */
const LADLE = 1.9;

const doorAt = (shape: number, zoom: number) =>
  50 + (((DOOR - 1800) / 900) * zoom * 100) / shape;

describe("the first hearth", () => {
  it.each(SHAPES)("is clear of Auntie Ladle, %s wide", (shape) => {
    const { spot } = panel.actors!.find(({ who }) => who === "ladle")!;
    const head = spot.x - (spot.height * LADLE) / shape / 2;
    expect(head).toBeGreaterThan(doorAt(shape, panel.camera!.to.zoom));
  });
  it("is looked at by everybody there when it catches", () => {
    const there = panel.actors!.filter(({ who }) => who !== "zip");
    expect(there.map(({ facing }) => facing)).toEqual(there.map(() => "left"));
  });
});
