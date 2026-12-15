import { describe, expect, it } from "vitest";
import {
  RING_WIDTH_STEPS,
  ringPx,
  ringWidthStep,
  ringWidthSteps,
} from "../../apps/client/src/skins/ring-bake";

/**
 * The widths a Mythic back ring is painted at (skins/ring-bake.ts): the
 * Lobby (full width) and the Plaza (full width or edge-on) land on a step
 * exactly, so their pictures are the drawing to the pixel; a fight's
 * part-way turn rounds by under half a step.
 */
describe("Mythic ring width steps", () => {
  for (const floor of [0.3, 0.34]) {
    it(`full width and edge-on (${floor}) are steps, exactly`, () => {
      expect(ringWidthStep(1, floor)).toBe(1);
      expect(ringWidthStep(floor, floor)).toBe(floor);
      // Narrower than edge-on draws edge-on (the ring's own floor).
      expect(ringWidthStep(0.1, floor)).toBe(floor);
    });
    it(`every width rounds to a painted step within half a step (${floor})`, () => {
      const steps = ringWidthSteps(floor);
      expect(steps).toHaveLength(RING_WIDTH_STEPS + 1);
      expect(new Set(steps).size).toBe(steps.length);
      const half = (1 - floor) / RING_WIDTH_STEPS / 2;
      for (let kx = floor; kx <= 1; kx += 0.0007) {
        const s = ringWidthStep(kx, floor);
        expect(steps).toContain(s);
        expect(Math.abs(s - kx)).toBeLessThanOrEqual(half + 1e-9);
      }
    });
  }
  it("a size on screen keys in hundredths, never zero", () => {
    expect(ringPx(1.234)).toBe(1.23);
    expect(ringPx(0)).toBe(0.25);
  });
});
