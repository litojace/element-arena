import { expect, it, vi } from "vitest";

// (Nothing is drawn here; the box's own modules want a page's classes.)
vi.mock("phaser", () => ({ default: {} }));
vi.stubGlobal("Path2D", class {});
class Matrix {
  translate = () => this;
  scale = () => this;
  rotate = () => this;
}
vi.stubGlobal("DOMMatrix", Matrix);
const drawTheBox = vi.fn((_: { c: unknown }) => {});
vi.mock("../../scripts/series/episodes/ep2/cast/box-drawing", () => ({
  drawTheBox,
}));
const { drawsHeldBox } =
  await import("../../scripts/series/episodes/ep2/cast/held-box");

// (Shot 24: asked for its shape on another sheet, it drew a tiny box in the
// corner of its holder's picture: a brown scrap on the wall.)
it("draws a held box on the sheet it is asked for, and nowhere else", () => {
  const sheet = () => ({ save() {}, transform() {}, restore() {} }),
    [own, other] = [sheet(), sheet()],
    draws = drawsHeldBox(
      { c: own } as never,
      {} as never,
      { x: 0, y: 0, tall: 1 } as never,
      { x: -55, up: 0 },
      {} as never,
    );
  draws(own as never);
  draws(other as never);
  expect(drawTheBox.mock.calls.map(([pen]) => pen.c)).toEqual([own, other]);
});
