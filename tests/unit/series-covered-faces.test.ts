import { describe, expect, it } from "vitest";
import {
  coveredFaces,
  type FaceSeen,
} from "../../scripts/series/continuity/covered-faces";

const LIMIT = { most: 12, step: 3 } as const;
/** Voltkit's face from one frame to another, every third. */
const face = (from: number, to: number, its: Partial<FaceSeen> = {}) =>
  Array.from(
    { length: Math.floor((to - from) / LIMIT.step) + 1 },
    (_, i): FaceSeen => ({
      ...{ frame: from + i * LIMIT.step, shot: 0, who: "voltkit" },
      ...{ of: 15, inPicture: 15, shows: 0, ...its },
    }),
  );

describe("a face that is covered", () => {
  it("is named when it stays so", () => {
    expect(coveredFaces(face(30, 60), LIMIT)).toEqual([
      { who: "voltkit", from: 30, to: 60 },
    ]);
  });
  it("may be so for a moment, passing behind another", () => {
    expect(coveredFaces(face(30, 39), LIMIT)).toEqual([]);
  });
  it("starts anew after it was seen, and after a cut", () => {
    const seenBetween = [
        ...face(30, 39),
        ...face(42, 42, { shows: 9 }),
        ...face(45, 54),
      ],
      cutBetween = [...face(30, 39), ...face(42, 51, { shot: 1.4 })];
    expect(coveredFaces(seenBetween, LIMIT)).toEqual([]);
    expect(coveredFaces(cutBetween, LIMIT)).toEqual([]);
  });
  it("isn't one that the frame ends, nor one of which an eye is seen", () => {
    expect(coveredFaces(face(30, 60, { inPicture: 6 }), LIMIT)).toEqual([]);
    expect(coveredFaces(face(30, 60, { shows: 4 }), LIMIT)).toEqual([]);
  });
});
