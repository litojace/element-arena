import { describe, expect, it } from "vitest";
import { FaceChange } from "../../apps/client/src/animation/face-change";

/** A comic's figure changes its face behind a blink, never at a stroke. */
const SAD = { mood: "sad" } as const,
  GLAD = { mood: "gentle" } as const;

describe("a change of face", () => {
  it("closes the eyes on the old face and opens them on the new", () => {
    const change = new FaceChange();
    expect(change.at(SAD, 0)).toEqual({ face: SAD, open: 1 });
    const seen = Array.from({ length: 16 }, (_, i) =>
      change.at(GLAD, 16 * (i + 1)),
    );
    const turn = seen.findIndex(({ face }) => face === GLAD);
    expect(turn).toBeGreaterThan(0);
    expect(seen[turn - 1]!.open).toBeLessThan(0.3);
    expect(seen[turn]!.open).toBeLessThan(0.3);
    expect(seen.at(-1)).toEqual({ face: GLAD, open: 1 });
  });
  it("starts, goes back and jumps ahead with no blink", () => {
    const change = new FaceChange();
    change.at(SAD, 1000);
    expect(change.at(GLAD, 500)).toEqual({ face: GLAD, open: 1 });
    expect(change.at(SAD, 5000)).toEqual({ face: SAD, open: 1 });
  });
});
