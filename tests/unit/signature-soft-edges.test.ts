import { describe, expect, it } from "vitest";
import {
  SIGNATURE_ENTRANCES,
  SIGNATURE_VICTORIES,
} from "../../apps/client/src/skins/signature";
import type { G, Pt } from "../../apps/client/src/skins/signature/shapes";

/**
 * Light and night in the air end softly (docs/signature-effects.md): behind
 * a party of three they stand in the middle of the picture, where a straight
 * line across their top or an upright cut at their side shows.
 */
interface Fill {
  pts: Pt[];
  alpha: number;
}
/** What an effect fills at its held moment, as a 2D canvas is asked to. */
function fillsOf({
  draw,
  still,
}: (typeof SIGNATURE_ENTRANCES)[string]): Fill[] {
  const fills: Fill[] = [];
  let alpha = 1;
  const g: G = new Proxy({} as never, {
    get:
      (_t, name: string) =>
      (first: never, second = 1) => {
        if (name === "fillStyle") alpha = second;
        if (name === "fillPoints") fills.push({ pts: first, alpha });
        return g;
      },
  });
  draw(g, 0, 0, 1, still);
  return fills;
}
const covers = (pts: Pt[], x: number, y: number) =>
  pts.reduce((inside, a, i) => {
    const b = pts[(i || pts.length) - 1];
    return a.y > y !== b.y > y &&
      x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x
      ? !inside
      : inside;
  }, false);
/** How much of what lies behind (x, y) is covered, 0 to 1. */
const inkAt = (fills: Fill[], x: number, y: number) =>
  1 -
  fills.reduce(
    (seen, { pts, alpha }) => (covers(pts, x, y) ? seen * (1 - alpha) : seen),
    1,
  );
const range = (from: number, to: number, step: number) =>
  Array.from(
    { length: Math.round((to - from) / step) },
    (_, i) => from + i * step,
  );

describe("light and night in the air", () => {
  it("Skyfall's night fades in from the top without a line or a band", () => {
    const fills = fillsOf(SIGNATURE_ENTRANCES["borealis-entrance"]);
    const night = range(-200, -60, 0.5).map((y) => inkAt(fills, 0, y));
    const steps = night.slice(1).map((ink, i) => ink - night[i]);
    expect(night[0]).toBe(0);
    expect(Math.max(...night)).toBeGreaterThan(0.9);
    expect(Math.max(...steps)).toBeLessThan(0.05);
  });

  it("the Northern Lights' ribbon comes to a point where it folds", () => {
    const fills = fillsOf(SIGNATURE_VICTORIES["borealis-victory"]);
    // The near fold on the right, clear of the pines.
    const heights = range(60, 180, 1).map(
      (x) =>
        range(-200, -75, 1).filter((y) => inkAt(fills, x, y) > 0.15).length,
    );
    const side = heights.findLastIndex((height) => height > 0);
    expect(side).toBeGreaterThan(30);
    // It comes to a point: it stands up over a stretch, not at its side.
    expect(heights[side - 3]).toBeLessThan(Math.max(...heights) / 4);
    expect(heights[side - 20]).toBeLessThan(Math.max(...heights) * 0.8);
  });
});
