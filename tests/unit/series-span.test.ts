import { describe, expect, it } from "vitest";
import {
  isSpan,
  shotsIn,
  shotsRound,
  spanFrom,
} from "../../scripts/series/continuity/span";

const SHOTS = [
    { name: "1", from: 0, lasts: 4 },
    { name: "2", from: 4, lasts: 2 },
    { name: "3", from: 6, lasts: 3 },
    { name: "4", from: 9, lasts: 5 },
  ],
  names = (shots: readonly { name: string }[]) => shots.map((it) => it.name);

describe("a stretch of a film by its seconds", () => {
  it("is typed in seconds or in minutes and seconds", () => {
    expect(spanFrom("48-65.5")).toEqual({ from: 48, to: 65.5 });
    expect(spanFrom("0:48-1:05.5")).toEqual({ from: 48, to: 65.5 });
  });
  it("is told from a shot's name", () => {
    expect(["25", "25b", "1:15", undefined].map(isSpan)).toEqual([
      false,
      false,
      false,
      false,
    ]);
    expect(isSpan("4-6")).toBe(true);
  });
  it("says what was typed when it is no stretch", () => {
    expect(() => spanFrom("65-48")).toThrow('"65-48"');
    expect(() => spanFrom("25b")).toThrow('"25b"');
  });
  it("has the shots with a frame in it, not those that only touch it", () => {
    expect(names(shotsIn(SHOTS, { from: 4, to: 9 }))).toEqual(["2", "3"]);
    expect(names(shotsIn(SHOTS, { from: 5, to: 9.5 }))).toEqual([
      "2",
      "3",
      "4",
    ]);
  });
  it("has a border on either side, where the film goes on", () => {
    expect(names(shotsRound(SHOTS, { from: 4, to: 6 }))).toEqual([
      "1",
      "2",
      "3",
    ]);
    expect(names(shotsRound(SHOTS, { from: 0, to: 4 }))).toEqual(["1", "2"]);
  });
  it("names the film's end when it is past it", () => {
    expect(() => shotsIn(SHOTS, { from: 20, to: 30 })).toThrow("14.0 s");
  });
});
