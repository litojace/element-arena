import { describe, expect, it } from "vitest";
import { FPS } from "../../scripts/series/engine/scene";
import { isNewStep } from "../../scripts/series/one-step";

describe("toes, then the heel", () => {
  it("are one step three frames apart, wherever in the film", () => {
    for (let frame = 0; frame < 5250; frame++) {
      expect(isNewStep((frame + 3) / FPS, frame / FPS)).toBe(false);
      expect(isNewStep((frame + 4) / FPS, frame / FPS)).toBe(true);
    }
  });
  it("the first foot down is a step", () => {
    expect(isNewStep(0, undefined)).toBe(true);
  });
});
