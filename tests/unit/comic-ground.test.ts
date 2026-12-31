import { describe, expect, it } from "vitest";
import { actorFrame } from "../../apps/client/src/story/comic/comic-timing";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

// A digger sinks behind its hole's near lip; before it does, or on the road,
// it stands whole (LEAD on the finale's dig, 22 Dec: they slid down in front
// of the road).
const digger = (into: ComicActor["into"]): ComicActor => ({
  who: "pangrove",
  pose: "idle",
  into,
  spot: { x: 50, bottom: 10, height: 30 },
});
const groundAt = (into: ComicActor["into"], ms: number) =>
  actorFrame(digger(into), ms, ms - 16, () => true).ground;

describe("who goes into the ground", () => {
  it("is cut at the hole's lip from the start, or from when it says", () => {
    expect(groundAt({ bottom: 24 }, 0)).toBe(24);
    expect(groundAt({ bottom: 24, at: 900 }, 899)).toBeUndefined();
    expect(groundAt({ bottom: 24, at: 900 }, 900)).toBe(24);
  });

  it("stands whole on the ground", () => {
    expect(groundAt(undefined, 5000)).toBeUndefined();
  });
});
