import { describe, expect, it } from "vitest";
import {
  heldFor,
  roomMade,
  type HeldPart,
} from "../../apps/client/src/story/comic/cast/parts-room";

/** 377 of the heaviest comic's 650 MB were champions' parts at their full
 *  size, whose stills were painted (2 Jan 2027). */
describe("how much of a part is held for the biggest it is drawn", () => {
  it("is the half, quarter or eighth it is shrunk through, or all it needs", () => {
    expect([0.5, 0.49, 0.26, 0.25, 0.2, 0.13].map(heldFor)).toEqual([
      0.5, 0.5, 0.5, 0.25, 0.25, 0.25,
    ]);
    expect([0, 0.51, 0.8, 1].map(heldFor)).toEqual([0, 0.51, 0.8, 1]);
  });
});

describe("the room a comic's parts make for others", () => {
  const part = (key: string, more: Partial<HeldPart> = {}): HeldPart => ({
    ...{ key, whole: 100, share: 1, played: 0.5, next: 3 },
    ...more,
  });
  const given = (...of: Parameters<typeof roomMade>) =>
    Object.fromEntries(roomMade(of[0], of[1], of[2]));

  it("takes nothing from anyone while all fit", () => {
    expect(given([part("a"), part("b")], 100, 300)).toEqual({});
  });
  it("holds first who is painted from again last, and no more than it takes", () => {
    const parts = [
      part("soon", { next: 1 }),
      part("never", { next: Infinity }),
      part("late", { next: 9 }),
    ];
    // (Each gives 75 of its 100.)
    expect(given(parts, 0, 230)).toEqual({ never: 0.5 });
    expect(given(parts, 0, 200)).toEqual({ never: 0.5, late: 0.5 });
  });
  it("never goes under what a panel plays, nor touches what is painted from now", () => {
    const parts = [
      part("now", { next: 0 }),
      part("close-up", { played: 1 }),
      part("small already", { share: 0.5 }),
      part("still only", { played: 0 }),
    ];
    expect(given(parts, 500, 10)).toEqual({ "still only": 0 });
  });
});
