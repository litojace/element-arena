import { describe, expect, it } from "vitest";
import { thumbFrame } from "../../apps/client/src/skin-thumbnails";
import { fighterFrame } from "../../apps/client/src/animation/fighter-frame";

// A skin's bitmap is sized in quarter steps of px per art unit; only a frame
// whose sides are multiples of 4 units makes every step whole pixels, so the
// bitmap keeps the SVG's exact shape (the measured frame is 210 wide: a
// 2× and 3× Roster laid bitmaps out 0.2 px shorter than their SVGs).
describe("the skin thumbnails' frame", () => {
  const measured = fighterFrame(["down"]);
  const frame = thumbFrame(measured);

  it("is whole size steps a side", () => {
    expect(frame[2] % 4).toBe(0);
    expect(frame[3] % 4).toBe(0);
  });

  it("holds the whole measured frame, grown evenly", () => {
    expect(frame[0]).toBeLessThanOrEqual(measured[0]);
    expect(frame[1]).toBeLessThanOrEqual(measured[1]);
    expect(frame[0] + frame[2]).toBeGreaterThanOrEqual(
      measured[0] + measured[2],
    );
    expect(frame[1] + frame[3]).toBeGreaterThanOrEqual(
      measured[1] + measured[3],
    );
    expect(frame[2] - measured[2]).toBeLessThan(4);
    expect(frame[3] - measured[3]).toBeLessThan(4);
  });

  it("leaves a frame already in steps as it is", () => {
    expect(thumbFrame([0, -12, 212, 216])).toEqual([0, -12, 212, 216]);
  });
});
