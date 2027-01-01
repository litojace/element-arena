import { describe, expect, it } from "vitest";
import {
  DOUBLE_TAP_MS,
  pressGuard,
} from "../../apps/client/src/story/press-guard";

describe("a quick double tap is one press", () => {
  /** Which of the presses at these moments count, the screen open at 0. */
  const counted = (...at: number[]) => {
    let now = 0;
    const counts = pressGuard(() => now);
    return at.filter((ms) => {
      now = ms;
      return counts();
    });
  };
  const soon = DOUBLE_TAP_MS - 1;

  it("counts presses a moment apart", () => {
    expect(counted(1000, 2000, 2000 + DOUBLE_TAP_MS)).toHaveLength(3);
  });

  it("counts the first of two quick ones, and the one after them", () => {
    expect(counted(1000, 1000 + soon, 1000 + DOUBLE_TAP_MS)).toEqual([
      1000,
      1000 + DOUBLE_TAP_MS,
    ]);
  });

  it("takes the press that opened the screen for the first", () => {
    expect(counted(soon, DOUBLE_TAP_MS)).toEqual([DOUBLE_TAP_MS]);
  });
});
