import { describe, expect, it } from "vitest";
import { ROOM } from "../../apps/client/src/story/comic/figure-room";
import { roomOf } from "../../apps/client/src/story/comic/cast";

describe("the room a comic's figure is painted in", () => {
  it("holds the shadow a lantern gives Inkpurr, and a copy has none", () => {
    expect(roomOf({ who: "inkpurr" }).right).toBeGreaterThan(ROOM.right);
    expect(roomOf({ who: "inkpurrCopy" }).right).toBe(ROOM.right);
    expect(roomOf({ who: "duskveil" })).toEqual(ROOM);
  });
});
