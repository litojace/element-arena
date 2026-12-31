import { describe, expect, it } from "vitest";
import { strayingIn } from "../../scripts/series/trembles";

const MOST = 0.3;
const glide = (trembles = 0) =>
  Array.from({ length: 40 }, (_, frame) => ({
    frame,
    x: 300 + 0.02 * frame ** 2 + (frame % 2 ? trembles : -trembles),
    y: 900,
  }));

describe("what stands still while the camera moves", () => {
  it("lets a smooth way be", () => {
    expect(strayingIn("the table", glide(), new Set(), MOST)).toEqual([]);
  });
  it("finds half a pixel to and fro", () => {
    expect(
      strayingIn("the table", glide(0.5), new Set(), MOST).length,
    ).toBeGreaterThan(30);
  });
  it("doesn't take a cut for it", () => {
    const track = glide().map((it) =>
      it.frame < 20 ? it : { ...it, x: it.x + 200 },
    );
    expect(strayingIn("the table", track, new Set([20]), MOST)).toEqual([]);
  });
});
