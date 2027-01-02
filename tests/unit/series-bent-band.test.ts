/** Goggles that have slipped: the glasses turn, and the band's ends stay where
 *  it goes round behind the head. */
import { describe, expect, it } from "vitest";
import { bentAt, turnedAt } from "../../scripts/series/props/bent-band";

/** Where the slip puts a point of the goggles, from the brow's middle. */
function slipped(x: number, y: number, askew: number) {
  const [a, b, c, d, e, f] = bentAt(x, askew);
  return { x: a * x + c * y + e, y: b * x + d * y + f };
}

describe("goggles that have slipped", () => {
  it.each([-0.2, 0.15])("keep both ends of the band, by %f", (askew) => {
    for (const end of [-23.8, 23.8]) {
      const at = slipped(end, 5, askew);
      expect(at.x).toBeCloseTo(end, 1);
      expect(Math.abs(at.y - 5)).toBeLessThan(0.1);
    }
  });
  it("turn both glasses whole, about the brow's middle", () => {
    const askew = 0.15;
    for (const x of [-18, -9, 0, 9, 18]) {
      const at = slipped(x, 2, askew);
      expect(at.x).toBeCloseTo(x * Math.cos(askew) - 2 * Math.sin(askew), 5);
      expect(at.y).toBeCloseTo(x * Math.sin(askew) + 2 * Math.cos(askew), 5);
    }
  });
  it("pull the band straight from the loop to the edge", () => {
    const steps = [19, 20, 21, 22, 23].map(turnedAt),
      falls = steps.slice(1).map((k, i) => steps[i]! - k);
    for (const fall of falls) expect(fall).toBeCloseTo(falls[0]!, 9);
  });
});
