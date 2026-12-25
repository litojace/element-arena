import { describe, expect, it } from "vitest";
import {
  keeperPieces,
  piecesOf,
  type KeeperWithFigure,
} from "../../apps/client/src/story/stickers/paint/keeper-figure";

// A sticker's Keeper is its 2.0 design (docs/story-stickers.md, "Drawing
// one"): once they were still version 1's bodies, long after the raids' and
// the comics' were not.
const KEEPERS: KeeperWithFigure[] = [
  "grumblecrag",
  "tidewyrm",
  "gloomshade",
  "somnara",
  "prismatail",
  "emberwing",
  "fizz",
  "crackle",
];

describe("the Keepers of the stickers", () => {
  it.each(KEEPERS)("%s is made of its 2.0 design's own pieces", (keeper) => {
    const painted = new Set(piecesOf(keeper).map(({ name }) => name));
    for (const facing of [0, 1, 7]) {
      const placed = keeperPieces({ id: keeper, pose: {}, facing }).map(
        (p) => p.piece,
      );
      expect(placed.length, `facing ${facing}`).toBeGreaterThan(3);
      expect(
        placed.filter((name) => !painted.has(name)),
        `facing ${facing}: placed, but not painted`,
      ).toEqual([]);
    }
  });
});
