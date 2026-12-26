import { describe, expect, it } from "vitest";
import { CLIP_MARGIN, STRIP_HEIGHT, marksClip } from "../visual/marks-clip";

/*
 * The marks check (tests/visual/marks-cut.ts) clips its five screenshots
 * to one rectangle: every strip it judges, the two screen pixels round
 * each it compares with, and the picture of a finding it logs. Nothing it
 * reads may fall outside.
 */
const VIEW = { width: 1440, height: 900 };

describe("the marks check's clip", () => {
  it("holds every strip with its margins", () => {
    const strips = [
      { x: 100, y: 50, w: 200 },
      { x: 600, y: 300, w: 40 },
    ];
    expect(marksClip(strips, VIEW)).toEqual({
      x: 100 - CLIP_MARGIN.left,
      y: 50 - CLIP_MARGIN.top,
      width: 640 + CLIP_MARGIN.right - (100 - CLIP_MARGIN.left),
      height: 300 + STRIP_HEIGHT + CLIP_MARGIN.bottom - (50 - CLIP_MARGIN.top),
    });
  });
  it("stays inside the screen", () => {
    const clip = marksClip(
      [
        { x: 0, y: 1, w: 1440 },
        { x: 10, y: 890, w: 5 },
      ],
      VIEW,
    );
    expect(clip).toEqual({ x: 0, y: 0, width: 1440, height: 900 });
  });
  it("leaves room for the two pixels judged round a strip", () => {
    // Two CSS px at the screen's scale (marks-cut.ts `reach`), one more for
    // the edge test.
    for (const side of ["left", "top", "right", "bottom"] as const)
      expect(CLIP_MARGIN[side]).toBeGreaterThanOrEqual(3);
  });
  it("names the strips when there is nothing to clip to", () => {
    expect(() => marksClip([], VIEW)).toThrow(/no strips/);
    expect(() => marksClip([{ x: 2000, y: 10, w: 5 }], VIEW)).toThrow(
      /outside the 1440x900 view/,
    );
  });
});
