import { describe, expect, it } from "vitest";
import {
  expectSteadyFacing,
  facingTwitches,
} from "../../scripts/effect-sheets/facing-check";

const film = (said: string) =>
  [...said].map((c) => ({ r: "right", d: "down" })[c]);

describe("a filmed fighter's facing", () => {
  it("may turn, and turn back after a while", () => {
    expect(facingTwitches(film("rrrrdddd"), 30)).toEqual([]);
    expect(facingTwitches(film(`rr${"d".repeat(8)}rr`), 30)).toEqual([]);
  });

  it("never flips for a picture or two (the first Legendary film)", () => {
    expect(facingTwitches(film("rrrrdddrrddddd"), 30)).toEqual([4, 7]);
    expect(() =>
      expectSteadyFacing({ me: film("rrrdrr"), foe: film("dddddd") }, 30),
    ).toThrow("me at 0.10 s");
  });

  it("is never taken as steady when none was read", () => {
    expect(() => expectSteadyFacing({ me: [undefined] }, 30)).toThrow(
      "No facing was read",
    );
  });
});
