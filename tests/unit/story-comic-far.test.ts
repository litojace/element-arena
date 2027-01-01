// Going off down a road (ComicActor.goesFar) and swaying to a song
// (ComicActor.sways): docs/story-comics.md.
import { describe, expect, it } from "vitest";
import { heldMove } from "../../apps/client/src/story/comic/comic-actors";
import {
  actorFrame,
  farAt,
  swayAt,
} from "../../apps/client/src/story/comic/comic-timing";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

const WALKER: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "up",
  goesFar: { at: 800, ms: 4000, to: { x: 50, bottom: 32 }, eye: 44 },
  spot: { x: 56, bottom: 8, height: 40 },
};
const DANCER: ComicActor = {
  who: "coral",
  pose: "idle",
  facing: "right",
  sways: { at: 300, every: 800, by: 4 },
  spot: { x: 30, bottom: 9, height: 30 },
};
const frameOf = (a: ComicActor, ms: number, still = false) =>
  actorFrame(a, ms, ms - 16, heldMove, still);
const eachMs = Array.from({ length: 360 }, (_, i) => i * 16);

describe("a figure that goes off down a road", () => {
  it("stands at its spot until it sets off, and ends where it was sent", () => {
    expect(farAt(WALKER, 800)).toEqual({ size: 1, x: 56, bottom: 8 });
    const end = farAt(WALKER, 4800);
    expect(end.x).toBeCloseTo(50, 1);
    expect(end.bottom).toBeCloseTo(32, 1);
  });

  it("shrinks as its feet near the eye line, as the place's perspective has it", () => {
    for (const ms of eachMs) {
      const { size, bottom } = farAt(WALKER, ms);
      expect(size).toBeCloseTo((44 - bottom) / (44 - 8), 5);
    }
  });

  it("only ever goes further, more slowly to the eye the further it is", () => {
    const sizes = eachMs.map((ms) => farAt(WALKER, ms).size);
    sizes.slice(1).forEach((s, i) => expect(s).toBeLessThanOrEqual(sizes[i]));
    const gone = (from: number, to: number) =>
      farAt(WALKER, to).bottom - farAt(WALKER, from).bottom;
    expect(gone(1500, 2500)).toBeGreaterThan(gone(3500, 4500));
  });

  it("walks on the way; with Reduce motion it stands at its spot", () => {
    expect(frameOf(WALKER, 400).held).toBe("idle");
    expect(frameOf(WALKER, 2000).held).toBe("walk");
    expect(frameOf(WALKER, 2000, true)).toMatchObject({
      held: "idle",
      size: 1,
      bottom: 8,
    });
  });
});

describe("a figure that sways to a song", () => {
  it("leans to each side in turn, never further than it says, its feet still", () => {
    const leans = eachMs.map((ms) => swayAt(DANCER, ms));
    expect(Math.max(...leans)).toBeGreaterThan(3.5);
    expect(Math.min(...leans)).toBeLessThan(-3.5);
    for (const lean of leans) expect(Math.abs(lean)).toBeLessThanOrEqual(4);
    for (const ms of eachMs)
      expect(frameOf(DANCER, ms)).toMatchObject({ dx: 0, dy: 0 });
  });

  it("begins from standing, without a jerk", () => {
    expect(swayAt(DANCER, 300)).toBe(0);
    for (const ms of eachMs)
      expect(
        Math.abs(swayAt(DANCER, ms + 16) - swayAt(DANCER, ms)),
      ).toBeLessThan(0.35);
  });

  it("stands with Reduce motion", () => {
    expect(frameOf(DANCER, 700, true).lean).toBe(
      frameOf({ ...DANCER, sways: undefined }, 700, true).lean,
    );
  });
});
