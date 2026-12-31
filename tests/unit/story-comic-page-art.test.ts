import { expect, it } from "vitest";
import { piecesOf } from "../../apps/client/src/story/comic/cast/page-art";

// A Keeper's page cuts a piece in cells (boss-redesign/kit/split.ts); a comic
// shrinks the piece whole, whichever cell is on show.
it("a page's piece is one, with its cells placed from its first one's corner", () => {
  const cell = (ox: number, oy: number) => ({
    ...{ x: 0, y: 0, w: 10, h: 10 },
    q: 2,
    ox,
    oy,
  });
  const pieces = piecesOf({
    frames: {
      bowl: cell(20, 30),
      "bowl~1": cell(-5, 30),
      "bowl~2": cell(20, 36),
      cap: cell(1, 1),
    },
    splits: { bowl: ["bowl~1", "bowl~2"] },
  });
  const bowl = pieces.get("bowl")!;
  // Its middle 25 units further left in the cell: the cell starts 50 px right.
  expect(bowl.cells).toEqual([
    { name: "bowl~1", dx: 50, dy: 0 },
    { name: "bowl~2", dx: 0, dy: -12 },
  ]);
  expect(pieces.get("bowl~2")).toBe(bowl);
  expect(pieces.get("cap")).toEqual({ name: "cap", cells: [] });
});
