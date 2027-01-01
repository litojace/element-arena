import { describe, expect, it } from "vitest";
import {
  TRACES,
  tracesWrong,
  type TracedPicture,
} from "../../scripts/series/episodes/ep2/film/traces";

const TRACK = "the box's track",
  PRINTS = "the nut's dent and the prints";
const picture = (
  shot: number,
  t: number,
  drawn: readonly string[],
  seen = [TRACK, PRINTS],
): TracedPicture => ({
  ...{ shot, t, drawn },
  shows: ({ name }) => seen.includes(name),
});

describe("a mark in the flour stays until the story takes it away", () => {
  it("is told where its place is seen and it isn't there", () => {
    expect(tracesWrong(picture(44, 1, []))).toEqual([
      { name: TRACK, what: "gone" },
    ]);
    expect(tracesWrong(picture(44, 1, [TRACK]))).toEqual([]);
  });
  it("is nothing where its place is out of the picture", () => {
    expect(tracesWrong(picture(48, 1, [], []))).toEqual([]);
  });
  it("is there until what takes it, and never again", () => {
    expect(tracesWrong(picture(39, 0.1, [TRACK]))).toEqual([
      { name: PRINTS, what: "gone" },
    ]);
    expect(tracesWrong(picture(39, 0.5, [TRACK]))).toEqual([]);
    expect(tracesWrong(picture(40, 0, [TRACK, PRINTS]))).toEqual([
      { name: PRINTS, what: "back" },
    ]);
  });
  it("is in the look ahead of 1 too", () => {
    expect(tracesWrong(picture(1, 0, [], [TRACK]))).toEqual([
      { name: TRACK, what: "gone" },
    ]);
  });
  it("has each mark once", () => {
    expect(new Set(TRACES.map(({ name }) => name)).size).toBe(TRACES.length);
  });
});
