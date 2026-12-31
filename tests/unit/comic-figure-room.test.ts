import { describe, expect, it } from "vitest";
import { ROOM } from "../../apps/client/src/story/comic/figure-room";
import { roomOf } from "../../apps/client/src/story/comic/cast";

describe("the room a comic's figure is painted in", () => {
  it("holds the shadow a lantern gives Inkpurr, and a copy has none", () => {
    // (Its shadow lay in Duskveil's picture beside it: Duskveil floated.)
    const [real, copy] = [
      roomOf({ who: "inkpurr" }),
      roomOf({ who: "inkpurrCopy" }),
    ];
    expect(real.right).toBeGreaterThan(copy.right);
    expect(real.bottom).toBeGreaterThan(copy.bottom);
    // Room for the tail, whichever side it is on, and none for a shadow.
    expect(copy.right).toBe(copy.left);
    expect(copy.bottom).toBe(ROOM.bottom);
    expect(roomOf({ who: "duskveil" })).toEqual(ROOM);
  });
});
