import { describe, expect, it } from "vitest";
import { eyeSpans } from "../../apps/client/src/story/comic/cast/closed-eyes";

/** A picture from rows of text: "#" painted, "." clear, "o" too faint. */
const alphaOf = (rows: string[]) => (x: number, y: number) =>
  ({ "#": 255, o: 40, ".": 0 })[rows[y][x] as "#" | "o" | "."];

describe("a sleeper's closed eyes", () => {
  it("finds each eye by the columns it is painted in", () => {
    const rows = ["..##....###", ".####...###", "..##....##."];
    expect(eyeSpans(alphaOf(rows), 11, 3)).toEqual([
      [1, 5],
      [8, 11],
    ]);
  });
  it("finds one eye in profile, and none in an empty picture", () => {
    expect(eyeSpans(alphaOf([".###."]), 5, 1)).toEqual([[1, 4]]);
    expect(eyeSpans(alphaOf(["....."]), 5, 1)).toEqual([]);
  });
  it("takes a faint smudge between two eyes for no eye", () => {
    expect(eyeSpans(alphaOf(["##oo##"]), 6, 1)).toEqual([
      [0, 2],
      [4, 6],
    ]);
  });
});
