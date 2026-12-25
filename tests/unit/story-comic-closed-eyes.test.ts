import { describe, expect, it } from "vitest";
import {
  eyeSpans,
  lidLine,
} from "../../apps/client/src/story/comic/cast/closed-eyes";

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

describe("a closed eye's line", () => {
  const width = 20;
  it("sags in sleep and arches in a smile, never flat", () => {
    const asleep = lidLine("asleep", 0, width, 40);
    const smiling = lidLine("smiling", 0, width, 40);
    expect(asleep.middle - asleep.ends).toBeGreaterThan(width / 2);
    expect(smiling.ends - smiling.middle).toBeGreaterThan(width / 2);
  });
});
