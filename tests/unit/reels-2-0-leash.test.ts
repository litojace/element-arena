import { describe, expect, it } from "vitest";
import { blankInput } from "../../packages/shared/src/index";
import { leashed } from "../../scripts/instagram/reels-2-0/leash";

describe("a filmed fighter's leash", () => {
  const input = { ...blankInput(), dx: 1, dy: 0, dash: true, skill: 2 };

  it("lets a fighter near its place do as it likes, but never dash away", () => {
    expect(leashed(input, 28, { x: 110, y: 100 }, [100, 100])).toEqual({
      ...input,
      dash: false,
    });
  });

  it("walks it straight back from further out, still casting", () => {
    const back = leashed(input, 28, { x: 130, y: 140 }, [100, 100]);
    expect(back).toMatchObject({ dx: -0.6, dy: -0.8, dash: false, skill: 2 });
  });
});
