import { describe, expect, it } from "vitest";
import { pearlLie } from "../../apps/client/src/boss-redesign/tidelotl/place";

const [FRONT, THREE_QUARTER, SIDE] = [0, 1, 2];

describe("the shell under Tidelotl's pearl", () => {
  it("hangs straight down the brow from the front", () => {
    expect(pearlLie(FRONT).lean).toBeCloseTo(0);
    expect(pearlLie(FRONT).ball.x).toBeCloseTo(0);
  });
  it("turns with the head: it leans to the nose and narrows", () => {
    const [front, turned, side] = [FRONT, THREE_QUARTER, SIDE].map(pearlLie);
    expect(turned.lean).toBeGreaterThan(front.lean + 0.15);
    expect(side.lean).toBeGreaterThan(turned.lean + 0.15);
    expect(turned.wide).toBeLessThan(front.wide - 0.1);
    expect(side.wide).toBeLessThan(turned.wide - 0.1);
  });
  it("holds the pearl out past the brow from the side", () => {
    expect(pearlLie(SIDE).ball.x).toBeGreaterThan(3);
  });
});
