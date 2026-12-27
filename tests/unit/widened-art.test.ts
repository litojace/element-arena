import { describe, expect, it } from "vitest";
import {
  widened,
  widenedRun,
} from "../../apps/client/src/skins/tailored/widened";

describe("art widened or mirrored by its own numbers", () => {
  it("scales every x and leaves every y", () => {
    expect(widened("M1 2L-3 4Q5 6 7.5 8C1 1 2 2 3 3Z", -2)).toBe(
      "M-2 2L6 4Q-10 6 -15 8C-2 1 -4 2 -6 3Z",
    );
    expect(
      widenedRun(
        [
          [1, 2],
          [-3, 4],
        ],
        -2,
      ),
    ).toEqual([
      [-2, 2],
      [6, 4],
    ]);
  });
  // A sash end drawn with H came out crossed over the other one, like a letter.
  it.each(["M0 0H14Q2 2 3 3Z", "M0 0V14", "M0 0A5 5 0 1 1 9 9", "M0 0l3 3"])(
    "refuses a path whose numbers are not pairs of x and y: %s",
    (path) => {
      expect(() => widened(path, -1)).toThrow(path);
    },
  );
});
