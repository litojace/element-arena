// Where a bubble's tail comes down on a Keeper whose feelers stand over its
// face (cast/guest.ts FacePlace.aim): beside them, whichever way it looks.
// Without its own place the tail ended on Prismell's near feeler.
import { describe, expect, it } from "vitest";
import { faceOf } from "../../apps/client/src/story/comic/cast";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

const prismell = (facing: ComicActor["facing"]) =>
  faceOf({
    who: "prismell",
    pose: "idle",
    facing,
    spot: { x: 50, bottom: 10, height: 40 },
  })!;

describe("a tail to Prismell", () => {
  it("comes down behind its feelers, on its head", () => {
    const { aim, left, right } = prismell("left");
    // (They stand on the front half of the head.)
    expect(aim).toBeGreaterThan((left + right) / 2);
    expect(aim).toBeLessThan(right);
  });

  it("does so facing the other way too", () => {
    const [one, other] = [prismell("left"), prismell("right")];
    expect(other.aim).toBeCloseTo(1 - one.aim!);
    expect([other.left, other.right]).toEqual([1 - one.right, 1 - one.left]);
  });
});

describe("a tail to Snoozaku", () => {
  it("from its side stops at its cheek's edge, not at its eye", () => {
    // Its face was marked on a narrower head: a tail ran on to its eye.
    const { right } = faceOf({
      who: "snoozaku",
      pose: "idle",
      facing: "down",
      spot: { x: 50, bottom: 36, height: 24 },
    })!;
    expect(right).toBeGreaterThanOrEqual(0.95);
  });
});

describe("a tail to Lumiwick", () => {
  it("comes down beside its flame, not over it", () => {
    // It ended on the flame in the middle of its cap, which was hidden while
    // they talked of whether it would go out (chapter 6, terrace, 23 Dec).
    const { aim, right } = faceOf({
      who: "lumiwick",
      pose: "idle",
      facing: "down",
      spot: { x: 50, bottom: 20, height: 40 },
    })!;
    expect(Math.abs(aim! - 0.5)).toBeGreaterThan(0.1);
    expect(aim).toBeLessThan(right);
  });
});
