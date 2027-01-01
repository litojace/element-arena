import { describe, expect, it } from "vitest";
import { LID_DOWN } from "../../apps/client/src/animation/closed-lids";
import { FaceChange } from "../../apps/client/src/animation/face-change";

/** A comic's figure changes its face behind a blink, never at a stroke. */
const SAD = { mood: "sad" } as const,
  GLAD = { mood: "gentle" } as const,
  LAUGH = { mood: "happy" } as const;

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
  // A lid is the laugh's own arc turned over: it would flip for a moment.
  it.each([
    ["into a laugh", SAD, LAUGH],
    ["out of a laugh", LAUGH, SAD],
  ])("shows no lid on the way %s", (_, from, to) => {
    const change = new FaceChange();
    change.at(from, 0);
    const seen = Array.from({ length: 50 }, (_, i) => change.at(to, 4 * i + 4));
    expect(seen.filter(({ open }) => open < LID_DOWN)).toEqual([]);
    expect(seen.filter(({ face, open }) => face === LAUGH && open < 1)).toEqual(
      [],
    );
    expect(seen.at(-1)).toEqual({ face: to, open: 1 });
    // One change of face, not back and forth.
    const turn = seen.findIndex(({ face }) => face === to);
    expect(seen.slice(turn).every(({ face }) => face === to)).toBe(true);
  });
  it("starts, goes back and jumps ahead with no blink", () => {
    const change = new FaceChange();
    change.at(SAD, 1000);
    expect(change.at(GLAD, 500)).toEqual({ face: GLAD, open: 1 });
    expect(change.at(SAD, 5000)).toEqual({ face: SAD, open: 1 });
  });
  // Turned round for a wave, a lowered lid flashed before its laughing eyes.
  it("is none as it comes round from having its back to us", () => {
    const change = new FaceChange();
    change.at(SAD, 0);
    change.unseen();
    expect(change.at(LAUGH, 16)).toEqual({ face: LAUGH, open: 1 });
  });
});
